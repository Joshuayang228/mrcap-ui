import type { ReactNode } from 'react'

export interface PageHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  eyebrow?: ReactNode
  leading?: ReactNode
  actions?: ReactNode
  bordered?: boolean
  className?: string
}

/**
 * 统一页面标题区（PageHeader）。
 * 保持标题、说明与右侧操作槽在同一垂直基线，窄屏下自动换行不挤压按钮。
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  leading,
  actions,
  bordered = true,
  className = '',
}: PageHeaderProps) {
  return (
    <header
      data-foundation="page-header"
      className={`flex flex-wrap items-start justify-between gap-3 ${bordered ? 'border-b pb-3.5' : ''} ${className}`.trim()}
      style={bordered ? { borderColor: 'var(--border-subtle)' } : undefined}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        {leading ? <div className="mt-0.5 shrink-0">{leading}</div> : null}
        <div className="min-w-0 flex-1 space-y-1">
          {eyebrow ? (
            <div
              className="text-[length:var(--type-meta)] font-medium leading-[var(--line-height-meta)]"
              style={{ color: 'var(--accent-fg)' }}
            >
              {eyebrow}
            </div>
          ) : null}
          <h1
            className="text-[length:var(--type-title)] font-semibold leading-[var(--line-height-title)] tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h1>
          {subtitle ? (
            <p
              className="text-[length:var(--type-caption)] leading-[var(--line-height-caption)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
