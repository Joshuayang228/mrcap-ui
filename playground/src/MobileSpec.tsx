import { useLayoutEffect, useRef, useState } from 'react'
import { ActionButton, Switch, type DrawerDetent } from 'mrcap-ui'

const dimensions = [
  ['touch', '最小热区'], ['button', '主按钮'],
  ['row', '单行列表'], ['row-detail', '双行列表'],
  ['top', '顶部栏'], ['tabs', '底部导航'],
  ['fab', '悬浮按钮'], ['action', '菜单项'],
  ['inset', '页面与卡片内边距'], ['section-gap', '分组间距'],
  ['text-gap', '主副标题间距'], ['group-gap', '组标题间距'],
]
const samples = [
  ['title', '今日练习', 600], ['body', '自动盲听播报', 500],
  ['control', '咖啡馆点单', 400], ['caption', '每天 20:00 提醒', 400], ['meta', '数据仅保存在本机', 400],
] as const

interface MobileSpecProps {
  width: number
  onWidth: (value: number) => void
  inspect: boolean
  onInspect: (value: boolean) => void
  icons: boolean
  onIcons: (value: boolean) => void
  onSheet: () => void
  onDrawer: (value: DrawerDetent) => void
}

export function MobileSpec(props: MobileSpecProps) {
  const panel = useRef<HTMLElement>(null)
  const [values, setValues] = useState<string[]>([])
  // 字号由展厅外层控制，读取当前样张的计算值，避免在说明中维护第二份尺寸表。
  useLayoutEffect(() => {
    const node = panel.current!
    const measure = () => {
      const css = getComputedStyle(node)
      setValues([
        ...dimensions.map(([key]) => css.getPropertyValue('--mobile-' + key).trim()),
        ...Array.from(node.querySelectorAll('[data-sample]'), el => {
          const style = getComputedStyle(el)
          return [style.fontSize, style.lineHeight].map(v => Number.parseFloat(v).toFixed(1)).join(' / ')
        }),
      ])
    }
    measure()
    const observer = new ResizeObserver(measure)
    node.querySelectorAll('[data-sample]').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={panel} className="min-w-0 space-y-4 text-[length:var(--type-control)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[length:var(--type-title)] font-semibold">移动端设计规范</h2>
        <div className="flex gap-1">
          {[375, 390].map(w => (
            <ActionButton key={w} aria-pressed={props.width === w} onClick={() => props.onWidth(w)}
              variant={props.width === w ? 'solid' : 'default'}>{w}px</ActionButton>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <Switch showLabel label="标出热区" checked={props.inspect} onChange={props.onInspect} />
        <Switch showLabel label="列表图标" checked={props.icons} onChange={props.onIcons} />
      </div>
      <section>
        <h3>尺寸与间距 · 控件为最小值，安全区另计</h3>
        <dl className="mt-2 grid grid-cols-2 gap-x-5">
          {dimensions.map(([key, label], i) => (
            <div key={key} className="flex justify-between gap-1 border-b py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <dt>{label}</dt><dd className="tabular-nums" style={{ color: 'var(--accent-fg)' }}>{values[i]}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h3 className="mb-2">排版 · 字号 / 行高（px）</h3>
        {samples.map(([key, label, weight], i) => (
          <div key={key} className="flex items-baseline gap-2 py-0.5">
            <span className="w-14 capitalize" style={{ color: 'var(--text-muted)' }}>{key}</span>
            <span data-sample style={{ fontSize: 'var(--type-' + key + ')', lineHeight: 1.5, fontWeight: weight }}>{label}</span>
            <span className="ml-auto shrink-0 tabular-nums">{values[dimensions.length + i]}</span>
          </div>
        ))}
      </section>
      <div className="space-y-2">
        <h3>短操作用菜单，需要选择和确认时用抽屉</h3>
        <div className="flex flex-wrap gap-2">
          <ActionButton onClick={props.onSheet}>操作菜单</ActionButton>
          <ActionButton onClick={() => props.onDrawer('compact')}>紧凑 ≤50%</ActionButton>
          <ActionButton onClick={() => props.onDrawer('half')}>半屏 55%</ActionButton>
          <ActionButton onClick={() => props.onDrawer('tall')}>展开 82%</ActionButton>
        </div>
      </div>
    </section>
  )
}
