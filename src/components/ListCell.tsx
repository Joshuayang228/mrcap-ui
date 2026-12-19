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
    <section className={`space-y-[var(--mobile-group-gap)] ${className}`.trim()} data-foundation="list-group">
      {title ? (
        <div
          className="px-[var(--mobile-inset)] text-[length:var(--type-caption)] font-medium tracking-wide"
          style={{ color: 'var(--text-muted)' }}
        >
          {title}
        </div>
      ) : null}
      <div
        className="overflow-hidden rounded-[var(--radius-card)] border"
        style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
      >
        {children}
      </div>
      {footer ? (
        <div className="px-[var(--mobile-inset)] text-[length:var(--type-meta)] leading-5" style={{ color: 'var(--text-muted)' }}>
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
  /** 左侧图标样式：默认 `plain` 裸图标无底色，按需传 `tinted` 显示浅底圆角块 */
  iconVariant?: 'plain' | 'tinted'
  value?: ReactNode
  trailing?: ReactNode
  /** 列表与详情并排时标记当前展示的记录。 */
  current?: boolean
  showArrow?: boolean
  onClick?: () => void
  disabled?: boolean
  tone?: 'default' | 'danger'
  className?: string
}

/**
 * 移动端标准列表行（ListCell · 2.0）。
 * 最小 48px 触控高度，支持左图标（默认裸图标无底色）、主副文案、右侧值/控件与右箭头，点击态平滑反馈。
 */
export function ListCell({
  title,
  subtitle,
  icon,
  iconVariant = 'plain',
  value,
  trailing,
  current = false,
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
        iconVariant === 'tinted' ? (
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
        ) : (
          <span
            className="flex h-5 w-5 shrink-0 items-center justify-center"
            style={{ color: tone === 'danger' ? 'var(--danger)' : 'var(--text-secondary)' }}
            aria-hidden="true"
          >
            {icon}
          </span>
        )
      ) : null}
      <span className="min-w-0 flex-1 py-[6px] text-left">
        <span
          className="block break-words text-[length:var(--type-body)] font-medium leading-[1.5]"
          style={{ color: tone === 'danger' ? 'var(--danger)' : 'var(--text-primary)' }}
        >
          {title}
        </span>
        {subtitle ? (
          <span className="mt-[var(--mobile-text-gap)] block break-words leading-[1.5] text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </span>
        ) : null}
      </span>
      {value ? (
        <span className="max-w-[45%] truncate text-[length:var(--type-control)]" style={{ color: 'var(--text-muted)' }}>
          {value}
        </span>
      ) : null}
      {trailing ? <span className="flex shrink-0 items-center">{trailing}</span> : null}
      {showArrow ? (
        <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
      ) : null}
    </>
  )

  const sharedClass = `relative flex ${subtitle ? 'min-h-[var(--mobile-row-detail)]' : 'min-h-[var(--mobile-row)]'} w-full items-center gap-3 px-[var(--mobile-inset)] py-[2px] transition [&:not(:first-child)]:before:pointer-events-none [&:not(:first-child)]:before:absolute [&:not(:first-child)]:before:top-0 [&:not(:first-child)]:before:right-[var(--mobile-inset)] [&:not(:first-child)]:before:left-[var(--mobile-inset)] [&:not(:first-child)]:before:h-px [&:not(:first-child)]:before:bg-[var(--border-subtle)] [&:not(:first-child)]:before:content-[''] ${
    interactive ? 'cursor-pointer hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)]' : ''
  } ${disabled ? 'cursor-not-allowed opacity-45' : ''} ${className}`.trim()

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-current={current || undefined}
        style={current ? { background: 'var(--accent-subtle)' } : undefined}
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
