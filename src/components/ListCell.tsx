import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export interface ListGroupProps {
  title?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * 移动端原生感分组列表容器（ListGroup · 2.0）。
 * 单层白卡 + 内部自动轻分割线，适合手机端设置页、个人中心与菜单分组。
 */
export function ListGroup({ title, footer, children, className = '' }: ListGroupProps) {
  return (
    <section className={`space-y-1.5 ${className}`.trim()} data-foundation="list-group">
      {title ? (
        <div
          className="px-3 text-[11.5px] font-medium tracking-wide"
          style={{ color: 'var(--text-muted)' }}
        >
          {title}
        </div>
      ) : null}
      <div
        className="overflow-hidden rounded-[var(--radius-card)] border divide-y divide-[var(--border-subtle)]"
        style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
      >
        {children}
      </div>
      {footer ? (
        <div className="px-3 text-[11px] leading-5" style={{ color: 'var(--text-muted)' }}>
          {footer}
        </div>
      ) : null}
    </section>
  )
}

export interface ListCellProps {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  value?: ReactNode
  trailing?: ReactNode
  showArrow?: boolean
  onClick?: () => void
  disabled?: boolean
  tone?: 'default' | 'danger'
  className?: string
}

/**
 * 移动端标准列表行（ListCell · 2.0）。
 * 最小 48px 触控高度，支持左图标、主副文案、右侧值/控件与右箭头，点击态平滑反馈。
 */
export function ListCell({
  title,
  subtitle,
  icon,
  value,
  trailing,
  showArrow = false,
  onClick,
  disabled = false,
  tone = 'default',
  className = '',
}: ListCellProps) {
  const interactive = Boolean(onClick) && !disabled
  const content = (
    <>
      {icon ? (
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)]"
          style={{
            background:
              tone === 'danger'
                ? 'color-mix(in srgb, var(--danger) 12%, transparent)'
                : 'var(--bg-secondary)',
            color: tone === 'danger' ? 'var(--danger)' : 'var(--accent-fg)',
          }}
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 text-left">
        <span
          className="block truncate text-[14px] font-medium leading-snug"
          style={{ color: tone === 'danger' ? 'var(--danger)' : 'var(--text-primary)' }}
        >
          {title}
        </span>
        {subtitle ? (
          <span className="mt-0.5 block truncate text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </span>
        ) : null}
      </span>
      {value ? (
        <span className="shrink-0 text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
          {value}
        </span>
      ) : null}
      {trailing ? <span className="flex shrink-0 items-center">{trailing}</span> : null}
      {showArrow ? (
        <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
      ) : null}
    </>
  )

  const sharedClass = `flex min-h-12 w-full items-center gap-3 px-3.5 py-2.5 transition ${
    interactive ? 'cursor-pointer hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)]' : ''
  } ${disabled ? 'cursor-not-allowed opacity-45' : ''} ${className}`.trim()

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        data-foundation="list-cell"
        className={sharedClass}
      >
        {content}
      </button>
    )
  }

  return (
    <div data-foundation="list-cell" className={sharedClass}>
      {content}
    </div>
  )
}
