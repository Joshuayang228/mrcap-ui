import { useState } from 'react'
import { DESIGN_THEME_ASSETS, SegmentedControl } from 'mrcap-ui'
import { contrastRatio, minimumContrast, surfaces, textRoles } from './contrast'

export function ThemeContrast() {
  const [surface, setSurface] = useState('app')
  const [key, label] = surfaces.find(([id]) => id === surface) ?? surfaces[0]
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[length:var(--type-title)] font-semibold">四主题文字对照</h2>
        <SegmentedControl ariaLabel="对照背景" value={surface} onChange={setSurface}
          items={surfaces.map(([id, label]) => ({ id, label }))} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {DESIGN_THEME_ASSETS.map(({ id, colors, labelZh }) => (
          <article key={id} data-theme={id} className="rounded-[var(--radius-card)] border p-4"
            style={{ background: colors[key], color: colors.text, borderColor: colors.border }}>
            <h3 className="mb-3 flex flex-wrap justify-between gap-2 text-[length:var(--type-body)] font-semibold">
              {labelZh}
              <span className="font-mono font-normal" style={{ color: colors.muted }}>{label} {colors[key]}</span>
            </h3>
            {textRoles.map(([role, title]) => {
              const ratio = contrastRatio(colors[role], colors[key])
              return (
                <div key={role} className="flex flex-wrap items-baseline justify-between gap-2 border-t py-3 text-[length:var(--type-control)]"
                  style={{ color: colors[role], borderColor: colors.border }}>
                  <span>{title} · {colors[role]}</span>
                  <span className="tabular-nums">{ratio.toFixed(2)}∶1 · {ratio >= minimumContrast ? '达标' : '需调整'}</span>
                </div>
              )
            })}
          </article>
        ))}
      </div>
      <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
        按普通文字 {minimumContrast}∶1 验收。仅计算默认主题的纯色组合，半透明叠层和图片背景需单独检查。
      </p>
    </section>
  )
}
