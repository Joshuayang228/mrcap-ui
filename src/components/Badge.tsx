import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

export interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

/**
 * 紧凑状态徽标（Badge · 2.0）。
 * 支持全部 5 种语义色并跟随全局 `--type-meta` 字号缩放。
 */
export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  const colors =
    tone === 'accent'
      ? { background: 'var(--accent-subtle)', color: 'var(--accent-fg)' }
      : tone === 'success' || tone === 'warning' || tone === 'danger'
        ? { background: `color-mix(in srgb, var(--${tone}) 15%, transparent)`, color: `var(--${tone})` }
        : { background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }

  return (
    <span
      data-foundation="badge"
      className={`inline-flex min-h-5 max-w-full items-center rounded-full px-2 py-0.5 text-[length:var(--type-meta)] font-medium leading-[var(--line-height-meta)] ${className}`.trim()}
      style={colors}
    >
      {children}
    </span>
  )
}
