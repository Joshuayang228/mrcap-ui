import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { collectSourceFiles, formatParityMarkdown, parseCliArgs, runOpenMigoParityAudit } from '../scripts/openmigo-parity.mjs'

function createSyntheticOpenMigoFixture() {
  const root = mkdtempSync(join(tmpdir(), 'mrcap-parity-'))
  const appSrc = join(root, 'src')
  const foundation = join(appSrc, 'components', 'foundation')
  const shell = join(appSrc, 'components', 'shell')
  mkdirSync(foundation, { recursive: true })
  mkdirSync(shell, { recursive: true })

  // 1. 同名但实现明显分歧：OpenMigo SelectField 用原生可见 <select>，与 mrcap-ui Portal combobox 不同
  writeFileSync(
    join(foundation, 'SelectField.tsx'),
    `
export interface SelectFieldProps { value: string; onChange: (v: string) => void }
export function SelectField({ value, onChange }: SelectFieldProps) {
  return <select value={value} onChange={e => onChange(e.target.value)} />
}
`,
  )

  // 2. 同名且 Props 略有差异：ActionButton
  writeFileSync(
    join(foundation, 'ActionButton.tsx'),
    `
export interface ActionButtonProps { variant?: string; onClick?: () => void; legacyFlag?: boolean }
export function ActionButton({ onClick }: ActionButtonProps) {
  return <button type="button" onClick={onClick} />
}
`,
  )

  // 3. 同名且静态结构接近：Divider（仍不可视为运行态已验证一致）
  writeFileSync(
    join(foundation, 'Divider.tsx'),
    `
export interface DividerProps { orientation?: 'horizontal' | 'vertical'; label?: string; className?: string }
export function Divider({ orientation, label, className }: DividerProps) {
  return <div data-foundation="divider" className={className}>{label ?? orientation}</div>
}
`,
  )

  // 4. 仅 OpenMigo foundation 独有组件
  writeFileSync(
    join(foundation, 'CompanionBanner.tsx'),
    `
export function CompanionBanner() {
  return <aside>banner</aside>
}
`,
  )

  // 5. Barrel 重导出
  writeFileSync(
    join(foundation, 'index.ts'),
    `
export * from './SelectField'
export * from './ActionButton'
export * from './Divider'
export * from './CompanionBanner'
`,
  )

  // 6. 非 foundation 目录内的同名独立实现（模拟 OpenMigo components/shell/ResizeHandle.tsx）
  writeFileSync(
    join(shell, 'ResizeHandle.tsx'),
    `
export function ResizeHandle() {
  return <div role="separator" />
}
`,
  )

  // 7. 应用源码消费面：同时包含直导 mrcap-ui、混用本地 foundation 与独立同名实现
  writeFileSync(
    join(appSrc, 'App.tsx'),
    `
import 'mrcap-ui/styles.css'
import { ThemePicker, ActionButton, Badge, LAYOUT_CLASSES } from 'mrcap-ui'
import { SelectField, CompanionBanner } from './components/foundation'
import { ResizeHandle } from './components/shell/ResizeHandle'
export function App() {
  return <>{ThemePicker}{ActionButton}{Badge}{SelectField}{CompanionBanner}{ResizeHandle}</>
}
`,
  )
  writeFileSync(
    join(appSrc, 'SettingsPanel.tsx'),
    `
import { ActionButton } from '@/components/foundation/ActionButton'
import type { DividerProps } from './components/foundation/Divider'
export const keep = (p: DividerProps) => [ActionButton, p]
`,
  )
  // 测试文件不应计入运行时消费面
  writeFileSync(
    join(appSrc, 'App.test.tsx'),
    `
import { Tooltip } from 'mrcap-ui'
export const testOnly = Tooltip
`,
  )

  return { root, appSrc, foundation }
}

describe('OpenMigo 可选只读双向对照命令', () => {
  it('准确识别重叠、仅一方、导入分流，并区分同名、信号分歧与运行态未验证', () => {
    const fixture = createSyntheticOpenMigoFixture()
    try {
      const report = runOpenMigoParityAudit({
        foundationDir: fixture.foundation,
        appSrcDir: fixture.appSrc,
      })

      expect(report.guarantees).toEqual({
        readOnly: true,
        nameOverlapDoesNotImplyBehavioralParity: true,
        directImportDoesNotImplyStable: true,
      })
      expect(report.summary.mrcapUiRegisteredCount).toBe(55)
      expect(report.summary.openMigoFoundationExportCount).toBe(4)
      expect(report.summary.overlapCount).toBe(3)
      expect(report.summary.onlyOpenMigoCount).toBe(1)
      expect(report.summary.appScannedFiles).toBe(3)

      // 仅一方导出
      expect(report.onlyOpenMigo.map((i) => i.name)).toEqual(['CompanionBanner'])
      expect(report.onlyMrcapUi.some((i) => i.name === 'ThemePicker')).toBe(true)

      // 区分同名与实现/信号分歧
      const byName = new Map(report.overlap.map((i) => [i.name, i]))
      const select = byName.get('SelectField')!
      expect(select.parityStatus).toBe('diverged-implementation')
      expect(select.runtimeBehaviorVerified).toBe(false)
      expect(select.consumerChannel).toBe('local-foundation')
      expect(select.signalDiffs.some((d) => d.signal === 'portal' && d.mrcapUi && !d.openMigo)).toBe(true)
      expect(select.signalDiffs.some((d) => d.signal === 'comboboxRole' && d.mrcapUi && !d.openMigo)).toBe(true)

      const actionBtn = byName.get('ActionButton')!
      expect(actionBtn.consumerChannel).toBe('mixed-import')
      expect(actionBtn.directImportFiles).toBe(1)
      expect(actionBtn.localFoundationFiles).toBe(1)
      expect(actionBtn.propsDiff.onlyOpenMigo).toContain('legacyFlag')

      const divider = byName.get('Divider')!
      expect(divider.parityStatus).toBe('static-surface-aligned-unverified')
      expect(divider.runtimeBehaviorVerified).toBe(false)

      // 导入分流（排除测试文件与纯 type import）
      expect(report.imports.directMrcapUi.map((i) => i.symbol)).toEqual(['ActionButton', 'Badge', 'LAYOUT_CLASSES', 'ThemePicker'])
      expect(report.summary.directMrcapUiSymbols).toBe(4)
      expect(report.summary.directRegisteredAssets).toBe(3)
      expect(report.imports.directMrcapUiSubpaths.map((i) => i.symbol)).toEqual(['mrcap-ui/styles.css'])
      expect(report.imports.localFoundation.map((i) => i.symbol)).toEqual(['ActionButton', 'CompanionBanner', 'SelectField'])
      expect(report.imports.localOutsideFoundation.map((i) => i.symbol)).toEqual(['ResizeHandle'])

      // Markdown 报告不得泄露绝对路径，且显式申明不假定导入即稳定
      const md = formatParityMarkdown(report)
      expect(md).not.toContain(fixture.root)
      expect(md).toContain('直接导入 `mrcap-ui` 不等于组件稳定')
      expect(md).toContain('SelectField')
      expect(md).toContain('CompanionBanner')
      expect(md).toContain('ResizeHandle')
    } finally {
      rmSync(fixture.root, { recursive: true, force: true })
    }
  })

  it('缺少显式参数或目录无效时拒绝执行，CLI 支持 --json 与 --help', () => {
    expect(() => runOpenMigoParityAudit({ foundationDir: '', appSrcDir: '' })).toThrow(/--foundation/)
    expect(() => parseCliArgs(['--unknown'])).toThrow(/未知参数/)
    expect(() => parseCliArgs(['--foundation', '--app-src', 'src'])).toThrow(/缺少目录路径/)
    expect(() => parseCliArgs(['--foundation='])).toThrow(/缺少目录路径/)

    const scriptPath = resolve('scripts/openmigo-parity.mjs')
    const helpOut = execFileSync(process.execPath, [scriptPath, '--help'], { encoding: 'utf8' })
    expect(helpOut).toContain('--foundation')
    expect(helpOut).toContain('--app-src')

    const fixture = createSyntheticOpenMigoFixture()
    try {
      const jsonOut = execFileSync(
        process.execPath,
        [scriptPath, '--foundation', fixture.foundation, '--app-src', fixture.appSrc, '--json'],
        { encoding: 'utf8' },
      )
      const parsed = JSON.parse(jsonOut)
      expect(parsed.summary.overlapCount).toBe(3)
      expect(parsed.guarantees.directImportDoesNotImplyStable).toBe(true)
      expect(jsonOut).not.toContain(fixture.root)
    } finally {
      rmSync(fixture.root, { recursive: true, force: true })
    }
  })

  it('遍历目录时跳过软链、目录连接点与循环 realpath，避免循环递归与越界扫描', () => {
    const root = resolve('virtual-root')
    const visitedReads: string[] = []
    const tree: Record<string, string[]> = {
      [root]: ['Button.tsx', 'loop-junction', 'linked-file.tsx', 'cycle-dir', 'nested'],
      [join(root, 'nested')]: ['Card.tsx'],
      [join(root, 'cycle-dir')]: ['ShouldNotRead.tsx'],
    }
    const fakeLstat = (target: string) => {
      if (target.endsWith('loop-junction') || target.endsWith('linked-file.tsx')) {
        return { isSymbolicLink: () => true, isDirectory: () => false, isFile: () => false }
      }
      if (target.endsWith('nested') || target.endsWith('cycle-dir') || target === root) {
        return { isSymbolicLink: () => false, isDirectory: () => true, isFile: () => false }
      }
      return { isSymbolicLink: () => false, isDirectory: () => false, isFile: () => true }
    }
    const fakeRealpath = (target: string) => (target.endsWith('cycle-dir') ? root : target)

    const files = collectSourceFiles(root, {
      fsOps: {
        readdirSync: (dir) => {
          visitedReads.push(dir)
          return tree[dir] ?? []
        },
        lstatSync: fakeLstat,
        realpathSync: fakeRealpath,
      },
    })

    expect(files).toEqual([join(root, 'Button.tsx'), join(root, 'nested', 'Card.tsx')].sort())
    expect(visitedReads).toEqual([root, join(root, 'nested')])

    // 若当前 OS/沙箱允许创建真实目录连接点/软链，再做一次真实文件系统端到端复验
    const fixture = createSyntheticOpenMigoFixture()
    const outsideDir = mkdtempSync(join(tmpdir(), 'mrcap-parity-outside-'))
    try {
      writeFileSync(
        join(outsideDir, 'OutsideSecret.tsx'),
        `
import { Tooltip } from 'mrcap-ui'
export function OutsideSecret() { return <>{Tooltip}</> }
`,
      )
      const linkType = process.platform === 'win32' ? 'junction' : 'dir'
      let createdRealLinks = false
      try {
        symlinkSync(fixture.foundation, join(fixture.foundation, 'loop-self'), linkType)
        symlinkSync(outsideDir, join(fixture.foundation, 'linked-outside'), linkType)
        symlinkSync(fixture.appSrc, join(fixture.appSrc, 'loop-app'), linkType)
        symlinkSync(outsideDir, join(fixture.appSrc, 'linked-app-outside'), linkType)
        createdRealLinks = true
      } catch (error) {
        const code = (error as NodeJS.ErrnoException)?.code
        if (code !== 'EPERM' && code !== 'EACCES') throw error
      }
      if (createdRealLinks) {
        const report = runOpenMigoParityAudit({
          foundationDir: fixture.foundation,
          appSrcDir: fixture.appSrc,
        })
        expect(report.summary.openMigoFoundationExportCount).toBe(4)
        expect(report.summary.appScannedFiles).toBe(3)
        expect(report.onlyOpenMigo.some((i) => i.name === 'OutsideSecret')).toBe(false)
        expect(report.imports.directMrcapUi.some((i) => i.symbol === 'Tooltip')).toBe(false)
      }
    } finally {
      rmSync(fixture.root, { recursive: true, force: true })
      rmSync(outsideDir, { recursive: true, force: true })
    }
  })
})
