import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const fixtures = fileURLToPath(new URL('./', import.meta.url))
const repo = join(fixtures, '../..')
const root = mkdtempSync(join(tmpdir(), 'mrcap-consumer-'))
const npm = (cwd, ...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
})

try {
  // 从真实 tarball 安装，避开仓库 paths、Vite alias 和展厅额外的 @source。
  // 离线复用宿主依赖，只有被测库来自 npm pack，临时目录不修改原项目的依赖树。
  const [pack] = JSON.parse(npm(repo, 'pack', '--ignore-scripts', '--json', '--pack-destination', root))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'ui-consumer', private: true, type: 'module' }))
  npm(root, 'install', '--offline', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund', './' + pack.filename)
  for (const name of ['react', 'react-dom', 'lucide-react', 'typescript', 'tailwindcss', '@types/react', '@types/react-dom']) {
    const target = join(root, 'node_modules', name)
    mkdirSync(join(target, '..'), { recursive: true })
    symlinkSync(join(repo, 'node_modules', name), target, process.platform === 'win32' ? 'junction' : 'dir')
  }
  for (const file of ['tsconfig.json', 'index.html', 'main.tsx', 'index.css', 'check.mjs']) {
    copyFileSync(join(fixtures, file), join(root, file))
  }
  copyFileSync(join(repo, 'playground/src/PatternsView.tsx'), join(root, 'PatternsView.tsx'))
  execFileSync(process.execPath, [join(repo, 'node_modules/typescript/bin/tsc'), '-p', root], { cwd: root, stdio: 'inherit' })
  await import(pathToFileURL(join(root, 'check.mjs')).href)
  const result = await build({
    root, configFile: false, envFile: false, logLevel: 'error', plugins: [react(), tailwindcss()],
    build: { modulePreload: false, cssMinify: false },
  })
  const css = result.output.filter(file => file.fileName.endsWith('.css')).map(file => file.source).join('')
  for (const selector of ['.foundation-compact-actions', '.foundation-compact-form', '.foundation-compose-mode',
    '.foundation-compose-submit', '.foundation-compact-editor', '--type-label:', '--type-hint:']) {
    assert.ok(css.includes(selector), '独立安装后缺少紧凑样式 ' + selector)
  }
  for (const selector of ['.border-l {', '.border-r {', '.foundation-select-field', '--mobile-touch:', '--z-overlay-select:', 'min-height: var(--mobile-row)']) {
    assert.ok(css.includes(selector), '消费端缺少样式 ' + selector)
  }
  assert.match(css, /\.foundation-text-field-outlined,[^{]+\{[^}]*min-height: var\(--mobile-touch\)/)
  assert.doesNotMatch(css, /\.foundation-text-field(?:-embedded)?,[^{]+\{[^}]*(?:min-height: var\(--mobile-touch\)|font-size: max\(16px)/)
  const entry = result.output.find(file => file.type === 'chunk' && file.isEntry)
  assert.ok(entry, '找不到消费端入口')
  execFileSync(process.execPath, [join(fixtures, 'interactions.mjs'), join(root, 'dist', entry.fileName)], {
    cwd: root, stdio: 'inherit',
  })
  console.log('消费端通过 · npm tarball / TS / ESM / Gate / Vite / Tailwind / 页面交互')
} finally {
  rmSync(root, { recursive: true, force: true })
}
