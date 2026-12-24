import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio, minimumContrast, surfaces, textRoles } from '../playground/src/contrast'
import * as MrcapUi from '../src/index'

describe('mrcap-ui 资产注册表与样式契约一致性', () => {
  it('注册表中的全部 55 个组件均在主入口真实导出且 key 唯一', () => {
    const keys = new Set<string>()
    expect(MrcapUi.MRCAP_UI_COMPONENTS.length).toBe(55)
    for (const item of MrcapUi.MRCAP_UI_COMPONENTS) {
      expect(keys.has(item.key), `重复 key: ${item.key}`).toBe(false)
      keys.add(item.key)
      expect(
        item.exportName in MrcapUi,
        `主入口缺少导出: ${item.exportName}`,
      ).toBe(true)
    }
  })

  it('styles.css 包含 Tailwind v4 @source、4 套正式主题、8 级 z-index 且不含 scrollbar-width: thin', () => {
    const raw = readFileSync(resolve('styles.css'), 'utf8')
    const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(raw).toContain('@source "./dist";')
    for (const theme of MrcapUi.DESIGN_THEME_ASSETS) {
      expect(raw).toContain(`[data-theme="${theme.id}"]`)
    }
    for (const zToken of [
      '--z-base:',
      '--z-sticky:',
      '--z-floating:',
      '--z-drawer:',
      '--z-popover:',
      '--z-modal:',
      '--z-overlay-select:',
      '--z-toast:',
    ]) {
      expect(raw).toContain(zToken)
    }
    expect(stripped).not.toContain('scrollbar-width: thin')
  })

  it('去重合并后的 4 份专题规范与总入口路由齐全', () => {
    for (const file of [
      'skills/mrcap-ui.md',
      'skills/visual-and-info.md',
      'skills/interaction-and-state.md',
      'skills/mobile-guidelines.md',
      'skills/audit-and-gates.md',
    ]) {
      expect(existsSync(resolve(file)), `缺少 Skill 文件: ${file}`).toBe(true)
    }
  })
})

it('主题色表与 CSS 一致，三类普通文字在三种背景上均达标', () => {
  const css = readFileSync(resolve('styles.css'), 'utf8')
  expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21)
  expect(contrastRatio('#abcdef', '#abcdef')).toBe(1)
  const tokens = {
    app: 'bg-primary', panel: 'bg-secondary', card: 'card-bg', text: 'text-primary',
    muted: 'text-muted', accentFg: 'accent-fg', accent: 'accent', accentHover: 'accent-emphasis',
    border: 'border-color', success: 'success', warning: 'warning', danger: 'danger',
  } as const
  for (const { id, colors } of MrcapUi.DESIGN_THEME_ASSETS) {
    const block = css.split(`[data-theme="${id}"] {`)[1].split('}')[0].replaceAll(' ', '')
    for (const key of Object.keys(tokens) as (keyof typeof tokens)[]) {
      expect(block, id).toContain(`--${tokens[key]}:${colors[key]};`)
    }
    expect(block).toContain(`--text-secondary:${colors.muted};`)
    for (const [role] of textRoles) {
      for (const [surface] of surfaces) {
        expect(contrastRatio(colors[role], colors[surface]), `${id} ${role}/${surface}`).toBeGreaterThanOrEqual(minimumContrast)
      }
    }
  }
})

it('故事有唯一入口，引用真实导出并覆盖每个资产与分组', () => {
  const stories = MrcapUi.FOUNDATION_STORIES
  expect(new Set(stories.map(s => s.key)).size).toBe(stories.length)
  expect(new Set(stories.map(s => s.group))).toEqual(new Set(MrcapUi.FOUNDATION_GROUPS.map(g => g.id)))
  for (const story of stories) {
    for (const name of story.exports) {
      expect(Object.hasOwn(MrcapUi, name), name).toBe(true)
    }
  }
  const unit = readFileSync(resolve('tests/components.test.tsx'), 'utf8')
  const sample = readFileSync(resolve('playground/src/PatternsView.tsx'), 'utf8')
  for (const asset of MrcapUi.MRCAP_UI_COMPONENTS) {
    if (asset.review.fixture) expect(sample).toMatch(new RegExp('<' + asset.exportName + '(?=[\\s/>])'))
    const linked = stories.some(story => story.group === asset.group && story.exports.some(name => name === asset.exportName))
    expect(linked, asset.exportName).toBe(true)
    if (asset.review.unit) expect(unit).toMatch(new RegExp('<' + asset.exportName + '(?=[\\s/>])'))
    if (asset.review.maturity === 'stable') {
      expect(asset.review.unit, asset.exportName).toBe(true)
      expect(asset.review.browser?.trim(), asset.exportName).toBeTruthy()
      expect(asset.review.consumer?.trim(), asset.exportName).toBeTruthy()
    }
  }
})

it('六维矩阵逐项覆盖注册资产，验收证据与注册表一致', () => {
  const lines = readFileSync(resolve('docs/modules/product-module-map.md'), 'utf8').split(/\r?\n/)
  const matrix = lines.filter(line => line.startsWith('|')).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
    .filter(cells => cells.length === 7)
  const dimensions = ['导航', '布局', '数据展示', '表单', '反馈', '移动端']
  const assets = MrcapUi.MRCAP_UI_COMPONENTS
  const assigned: string[] = []

  // 以注册表为证据源，按主任务唯一归属。各类证据可重叠，缺口须逐项判断。
  function checkCounts(label: string, items: typeof assets) {
    const reviews = items.map(item => item.review)
    const counts = (['unit', 'browser', 'fixture', 'consumer'] as const)
      .map(key => reviews.filter(review => review[key]).length)
    const missing = reviews.filter(r => !r.unit && !r.browser && !r.fixture && !r.consumer).length
    const rows = matrix.filter(([name]) => name === label)
    expect(rows, label).toEqual([[label, items.length, ...counts, missing].map(String)])
  }

  for (const label of dimensions) {
    const prefix = `- ${label} `
    const entries = lines.filter(line => line.startsWith(prefix))
    expect(entries, label).toHaveLength(1)
    const names = entries[0].slice(prefix.length).trim().split(/\s+/)
    assigned.push(...names)
    checkCounts(label, assets.filter(item => names.includes(item.exportName)))
  }
  expect(assigned.sort()).toEqual(assets.map(asset => asset.exportName).sort())
  checkCounts('合计', assets)
  const stable = assets.filter(item => item.review.maturity === 'stable')
  const preview = assets.filter(item => item.review.maturity === 'preview')
  expect(lines.some(line => line.includes(`${stable.length} 项稳定、${preview.length} 项预览`))).toBe(true)
  const evidence = readFileSync(resolve('docs/quality.md'), 'utf8')
  const readme = readFileSync(resolve('README.md'), 'utf8')
  expect(readme).toContain(`${stable.length} 项稳定组件`)
  for (const asset of stable) {
    expect(evidence).toContain(`| ${asset.exportName} | ${asset.review.consumer} |`)
    expect(readme, `README 缺少稳定组件 ${asset.exportName}`).toContain(asset.exportName)
  }

  const summary = MrcapUi.getComponentRegistrySummary()
  expect(summary.total).toBe(assets.length)
  expect(summary.byMaturity.stable).toBe(stable.length)
  expect(summary.byMaturity.preview).toBe(preview.length)
  expect(
    summary.byTier.stable + summary.byTier['needs-consumer'] + summary.byTier['needs-local'] + summary.byTier.unverified,
  ).toBe(assets.length)
  expect(summary.byTier.unverified).toBe(summary.byEvidence.none)
  expect(summary.tiers.stable).toContain('ThemePicker')

  // 缺证分层必须严格遵守晋级门槛，避免把局部本地证据误算为稳定
  for (const item of assets) {
    const tier = MrcapUi.getComponentEvidenceTier(item.review)
    if (tier === 'stable') {
      expect(item.review.maturity, item.exportName).toBe('stable')
      expect(item.review.unit && Boolean(item.review.browser?.trim()) && Boolean(item.review.consumer?.trim()), item.exportName).toBe(true)
    } else if (tier === 'needs-consumer') {
      expect(item.review.maturity, item.exportName).not.toBe('stable')
      expect(item.review.unit && Boolean(item.review.browser?.trim()), item.exportName).toBe(true)
    } else if (tier === 'needs-local') {
      expect(item.review.maturity, item.exportName).not.toBe('stable')
      expect(item.review.unit && Boolean(item.review.browser?.trim()), item.exportName).toBe(false)
      expect(
        item.review.unit || Boolean(item.review.browser?.trim()) || Boolean(item.review.fixture?.trim()) || Boolean(item.review.consumer?.trim()),
        item.exportName,
      ).toBe(true)
    } else {
      expect(item.review.unit, item.exportName).toBe(false)
      expect(item.review.browser, item.exportName).toBeUndefined()
      expect(item.review.fixture, item.exportName).toBeUndefined()
      expect(item.review.consumer, item.exportName).toBeUndefined()
    }
  }

  const tierTable = lines.filter(line => line.startsWith('|')).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
    .filter(cells => cells.length === 4)
  for (const [label, expected] of [
    ['已稳定（stable）', summary.byTier.stable],
    ['待补真实产品（needs-consumer）', summary.byTier['needs-consumer']],
    ['待补本地证据（needs-local）', summary.byTier['needs-local']],
    ['四项均未登记（unverified）', summary.byTier.unverified],
  ] as const) {
    const matched = tierTable.filter(([name]) => name === label)
    expect(matched, label).toHaveLength(1)
    expect(matched[0][1], label).toBe(String(expected))
  }
})
