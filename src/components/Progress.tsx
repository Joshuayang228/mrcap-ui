export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger'

export interface ProgressProps {
  /** 0-100；不传时显示不确定态条形进度 */
  value?: number
  max?: number
  label?: string
  showValue?: boolean
  tone?: ProgressTone
  size?: 'sm' | 'md'
  className?: string
}

const TONE_COLOR: Record<ProgressTone, string> = {
  accent: 'var(--accent)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
}

/**
 * 统一进度条（Progress）。
 * 支持确定态百分比与不确定态加载条，提供标准 `role="progressbar"` 无障碍属性。
 */
export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  tone = 'accent',
  size = 'md',
  className = '',
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100
  const indeterminate = typeof value !== 'number' || Number.isNaN(value)
  const clamped = indeterminate ? 0 : Math.min(safeMax, Math.max(0, value))
  const percent = indeterminate ? 38 : Math.round((clamped / safeMax) * 100)

  return (
    <div className={`w-full min-w-0 space-y-1.5 ${className}`.trim()} data-foundation="progress">
      {(label || (showValue && !indeterminate)) ? (
        <div className="flex items-center justify-between gap-2 text-[length:var(--type-caption)] leading-[var(--line-height-caption)]">
          <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
          {showValue && !indeterminate ? (
            <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
              {percent}%
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label ?? '任务进度'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        className={`w-full overflow-hidden rounded-full ${size === 'sm' ? 'h-1.5' : 'h-2'}`}
        style={{ background: 'color-mix(in srgb, var(--text-muted) 16%, var(--bg-secondary))' }}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-[var(--motion-normal)] ease-[var(--motion-ease)] ${indeterminate ? 'animate-pulse motion-reduce:animate-none' : ''}`}
          style={{
            width: `${percent}%`,
            background: TONE_COLOR[tone],
          }}
        />
      </div>
    </div>
  )
}
