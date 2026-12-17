import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

export interface TagProps {
  children: ReactNode
  tone?: TagTone
  icon?: ReactNode
  onRemove?: () => void
  removeLabel?: string
  className?: string
}

const TAG_STYLES: Record<TagTone, { background: string; color: string; border: string }> = {
  neutral: {
    background: 'color-mix(in srgb, var(--text-muted) 10%, var(--bg-secondary))',
    color: 'var(--text-secondary)',
    border: 'var(--border-subtle)',
  },
  accent: {
    background: 'var(--accent-subtle)',
    color: 'var(--accent-fg)',
    border: 'color-mix(in srgb, var(--accent) 28%, var(--border-color))',
  },
  success: {
    background: 'color-mix(in srgb, var(--success) 12%, transparent)',
    color: 'var(--success)',
    border: 'color-mix(in srgb, var(--success) 28%, var(--border-color))',
  },
  warning: {
    background: 'color-mix(in srgb, var(--warning) 12%, transparent)',
    color: 'var(--warning)',
    border: 'color-mix(in srgb, var(--warning) 28%, var(--border-color))',
  },
  danger: {
    background: 'color-mix(in srgb, var(--danger) 12%, transparent)',
    color: 'var(--danger)',
    border: 'color-mix(in srgb, var(--danger) 28%, var(--border-color))',
  },
}

/**
 * 分类标签与可移除芯片（Tag）。
 * 与纯状态提示用的 `Badge` 互补，支持前置图标与可移除关闭按钮。
 */
export function Tag({
  children,
  tone = 'neutral',
  icon,
  onRemove,
  removeLabel = '移除标签',
  className = '',
}: TagProps) {
  const palette = TAG_STYLES[tone]
  return (
    <span
      data-foundation="tag"
      className={`inline-flex max-w-full items-center gap-1 rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-[length:var(--type-caption)] font-medium leading-[var(--line-height-caption)] ${className}`.trim()}
      style={{
        background: palette.background,
        color: palette.color,
        borderColor: palette.border,
      }}
    >
      {icon ? <span className="flex shrink-0" aria-hidden="true">{icon}</span> : null}
      <span className="truncate">{children}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="-mr-1 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-[var(--hover-overlay)] focus-visible:outline-none"
        >
          <X size={11} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  )
}
