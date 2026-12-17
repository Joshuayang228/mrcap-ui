import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { auditMrcapUi, formatMrcapGateViolations } from '../src/gate/index'

describe('mrcap-ui/gate AST 防退化门禁', () => {
  it('能够精准拦截全部 9 类反模式负例', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mrcap-gate-neg-'))
    try {
      writeFileSync(
        join(dir, 'Bad.tsx'),
        `
export function Bad() {
  return (
    <section className="overflow-hidden">
      <div role="menu" />
      <select><option>a</option></select>
      <textarea />
      <input type="text" />
      <input type="date" />
      <TextField title="too long" />
      <fieldset className="m-0 space-y-2" />
      <div className="ring-2 divide-y z-[999] z-50" />
      <div className="flex items-center justify-center p-8">
        <EmptyState title="empty" />
      </div>
    </section>
  )
}
`,
      )
      writeFileSync(join(dir, 'bad.css'), '* { scrollbar-width: thin; }\n')

      const violations = auditMrcapUi({
        srcDir: dir,
        cssPath: join(dir, 'bad.css'),
        cwd: dir,
      })
      const rules = new Set(violations.map((v) => v.rule))
      expect(rules.has('raw-form-control')).toBe(true)
      expect(rules.has('raw-date-input')).toBe(true)
      expect(rules.has('textfield-title')).toBe(true)
      expect(rules.has('fieldset-margin-zero')).toBe(true)
      expect(rules.has('bare-ring')).toBe(true)
      expect(rules.has('bare-divide')).toBe(true)
      expect(rules.has('magic-z-index')).toBe(true)
      expect(rules.has('clipped-menu-section')).toBe(true)
      expect(rules.has('centered-state-wrapper')).toBe(true)
      expect(rules.has('scrollbar-width-thin')).toBe(true)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('合规范例与自带 Playground 展厅全部 0 违规通过', () => {
    const violations = auditMrcapUi({
      srcDir: 'playground/src',
      cssPath: 'styles.css',
      excludePathSegments: ['node_modules'],
    })
    expect(violations, formatMrcapGateViolations(violations)).toEqual([])
  })
})
