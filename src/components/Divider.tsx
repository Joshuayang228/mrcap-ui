import type { ReactNode } from 'react'

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical'
  label?: ReactNode
  className?: string
}

/**
 * 语义分隔线（Divider）。
 * 统一消费 `--border-subtle`，避免手写裸 `divide-y` / `border` 在 Tailwind v4 下出现黑线。
 */
export function Divider({
  orientation = 'horizontal',
  label,
  className = '',
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        data-foundation="divider"
        className={`inline-block h-4 w-px shrink-0 self-center ${className}`.trim()}
        style={{ background: 'var(--border-subtle)' }}
      />
    )
  }

  if (label) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        data-foundation="divider"
        className={`flex items-center gap-3 ${className}`.trim()}
      >
        <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
        <span
          className="shrink-0 text-[length:var(--type-meta)] leading-[var(--line-height-meta)]"
          style={{ color: 'var(--text-muted)' }}
        >
          {label}
        </span>
        <span className="h-px flex-1" style={{ background: 'var(--border-subtle)' }} />
      </div>
    )
  }

  return (
    <hr
      data-foundation="divider"
      className={`m-0 h-px w-full border-0 ${className}`.trim()}
      style={{ background: 'var(--border-subtle)' }}
    />
  )
}
