import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio, minimumContrast, surfaces, textRoles } from '../playground/src/contrast'
import * as MrcapUi from '../src/index'

describe('mrcap-ui 资产注册表与样式契约一致性', () => {
  it('注册表中的全部 54 个组件均在主入口真实导出且 key 唯一', () => {
    const keys = new Set<string>()
    expect(MrcapUi.MRCAP_UI_COMPONENTS.length).toBe(54)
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
      expect(asset.review.unit && asset.review.browser && asset.review.consumer, asset.exportName).toBeTruthy()
    }
  }
})
