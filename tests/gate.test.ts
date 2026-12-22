import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { auditMrcapUi, formatMrcapGateViolations, type MrcapGateRuleId } from '../src/gate/index'

it('扫描路径或 CSS 配置错误时不能以零违规通过', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gate-empty-'))
  try {
    expect(() => auditMrcapUi({ srcDir: join(dir, 'missing') })).toThrow()
    expect(() => auditMrcapUi({ srcDir: dir })).toThrow()
    writeFileSync(join(dir, 'App.tsx'), 'export const App = () => <div />')
    expect(() => auditMrcapUi({ srcDir: dir, cssPath: join(dir, 'missing.css') })).toThrow()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('mrcap-ui/gate 18 条 AST 防退化门禁', () => {
  it('能够精准拦截全部 18 类反模式负例（含 mobile 严格模式）', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mrcap-gate-neg-'))
    try {
      writeFileSync(
        join(dir, 'Bad.tsx'),
        `
export function Bad() {
  const onClick = () => {
    window.alert('bad')
  }
  return (
    <section className="overflow-hidden h-screen">
      <div role="menu" />
      <select><option>a</option></select>
      <textarea />
      <input type="text" />
      <input type="date" />
      <TextField title="too long" />
      <fieldset className="m-0 space-y-2" />
      <div className="ring-2 divide-y z-[999] z-50 border-l-4 bg-[#123456] text-[12.5px] aspect-[16/9]" />
      <div className="flex items-center justify-center p-8">
        <EmptyState title="empty" />
      </div>
      <SurfaceCard>
        <div className="max-h-[240px] overflow-y-auto">inner</div>
      </SurfaceCard>
      <button type="button" onClick={onClick} className="opacity-0 group-hover:opacity-100">del</button>
    </section>
  )
}
`,
      )
      writeFileSync(join(dir, 'bad.css'), '* { scrollbar-width: thin; }\n')

      const violations = auditMrcapUi({
        srcDir: dir,
        cssPath: join(dir, 'bad.css'),
        mobile: true,
        cwd: dir,
      })
      const rules = new Set(violations.map((v) => v.rule))
      const expectedRules: MrcapGateRuleId[] = [
        'raw-form-control',
        'raw-date-input',
        'textfield-title',
        'fieldset-margin-zero',
        'bare-ring',
        'bare-divide',
        'magic-z-index',
        'clipped-menu-section',
        'centered-state-wrapper',
        'scrollbar-width-thin',
        'no-left-accent-stripe',
        'no-system-dialog',
        'no-hardcoded-color',
        'no-100vh',
        'no-micro-font',
        'no-bare-aspect',
        'no-card-inner-scroll',
        'mobile-no-hover-only',
      ]
      for (const r of expectedRules) {
        expect(rules.has(r), `应拦截规则: ${r}`).toBe(true)
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('宿主 CSS 中精细字号使用 token，允许注释、变量定义和单独关闭规则', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mrcap-font-'))
    try {
      const cssPath = join(dir, 'app.css')
      writeFileSync(join(dir, 'Page.tsx'), 'export const Page = () => <div />')
      writeFileSync(cssPath, [
        '/* .x { font-size: 11.5px } */',
        ':root { --type-label: 11.5px } .ok { font-size: var(--type-label) }',
        '.caption { font-size: 11.5px }',
        '.hint { font-size: calc(1rem * 12.5 / 15) }',
      ].join('\n'))
      const options = { srcDir: dir, cssPath }
      expect(auditMrcapUi(options).map(v => [v.rule, v.line])).toEqual([['no-micro-font', 3], ['no-micro-font', 4]])
      expect(auditMrcapUi({ ...options, disabledRules: ['no-micro-font'] })).toEqual([])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('基础原语允许内部原生控件，仍须满足其余门禁', () => {
    const violations = auditMrcapUi({
      srcDir: 'src/components',
      mobile: true,
      disabledRules: ['raw-form-control'],
    })
    expect(violations, formatMrcapGateViolations(violations)).toEqual([])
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
