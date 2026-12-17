import { Loader2 } from 'lucide-react'

export type SpinnerSize = 'sm' | 'md' | 'lg'

export interface SpinnerProps {
  size?: SpinnerSize
  label?: string
  showLabel?: boolean
  className?: string
}

const SIZE_MAP: Record<SpinnerSize, number> = {
  sm: 14,
  md: 18,
  lg: 24,
}

/**
 * 统一加载指示器（Spinner）。
 * 遵循 Lucide 纤细线宽与语义主题色，支持 `prefers-reduced-motion` 并默认提供无障碍状态播报。
 */
export function Spinner({
  size = 'md',
  label = '加载中',
  showLabel = false,
  className = '',
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 ${className}`.trim()}
      style={{ color: 'var(--text-secondary)' }}
      data-foundation="spinner"
    >
      <Loader2
        size={SIZE_MAP[size]}
        className="shrink-0 animate-spin motion-reduce:animate-none"
        style={{ color: 'var(--accent)' }}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-[length:var(--type-caption)] leading-[var(--line-height-caption)]">
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  )
}
