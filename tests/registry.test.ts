import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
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

  it('沉淀的 8 份 AI 设计与工程规范 Skill 文件齐全', () => {
    for (const file of [
      'skills/mrcap-ui.md',
      'skills/info-architecture.md',
      'skills/design-taste.md',
      'skills/settings-and-forms.md',
      'skills/state-and-concurrency.md',
      'skills/interaction-rules.md',
      'skills/mobile-guidelines.md',
      'skills/ui-audit-checklist.md',
    ]) {
      expect(existsSync(resolve(file)), `缺少 Skill 文件: ${file}`).toBe(true)
    }
  })
})
