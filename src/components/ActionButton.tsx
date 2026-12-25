import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

export type ActionButtonTone = 'accent' | 'neutral' | 'danger'
export type ActionButtonVariant = 'default' | 'plain' | 'solid'
export type ActionButtonSize = 'sm' | 'md' | 'lg' | 'xl'

export interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  tone?: ActionButtonTone
  size?: ActionButtonSize
  variant?: ActionButtonVariant
  padding?: 'default' | 'none'
  busy?: boolean
  busyLabel?: string
}

const SIZE_CLASSES: Record<ActionButtonSize, { height: string; pad: string; text: string }> = {
  sm: { height: 'min-h-7', pad: 'px-2.5', text: 'text-[length:var(--type-meta)]' },
  md: { height: 'min-h-8', pad: 'px-3', text: 'text-[length:var(--type-caption)]' },
  lg: { height: 'min-h-9', pad: 'px-4', text: 'text-[length:var(--type-body)]' },
  xl: { height: 'min-h-[var(--mobile-button)] min-w-[var(--mobile-touch)]', pad: 'px-5', text: 'text-[length:var(--type-title)]' },
}

/**
 * 统一语义动作按钮（ActionButton · 2.0 成品默认态）。
 *
 * 背景：此前 ActionButton 与 Button 形成双轨，且默认锁死在 28px/11px 极小工具栏尺寸，带图标时也未内置间距。
 * 设计意图：收口 solid / default / plain 三种表面、accent / neutral / danger 三种语义与 busy 防抖动状态；
 *           默认使用标准 `md`（min-h-8 + --type-caption + gap-1.5），紧凑工具栏显式传 `size="sm"`。
 * 关键约束：busy 时保留原文宽度不引发周围元素跳动；hover/focus/disabled 不改变外部盒模型。
 */
export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(function ActionButton(
  {
    children,
    tone = 'neutral',
    size = 'md',
    variant = 'default',
    padding = 'default',
    busy = false,
    busyLabel = '处理中…',
    className = '',
    style,
    disabled,
    ...props
  },
  ref,
) {
  const colors =
    variant === 'solid'
      ? tone === 'accent'
        ? { color: 'var(--bg-primary)', background: 'var(--accent-emphasis)', borderColor: 'transparent' }
        : tone === 'danger'
          ? { color: 'var(--bg-primary)', background: 'var(--danger)', borderColor: 'transparent' }
          : { color: 'var(--bg-primary)', background: 'var(--text-primary)', borderColor: 'transparent' }
      : tone === 'accent'
        ? { color: 'var(--accent-fg)', background: 'var(--accent-subtle)', borderColor: 'transparent' }
        : tone === 'danger'
          ? {
              color: 'var(--danger)',
              background: 'color-mix(in srgb, var(--danger) 10%, transparent)',
              borderColor: 'color-mix(in srgb, var(--danger) 35%, transparent)',
            }
          : variant === 'plain'
            ? { color: 'var(--text-secondary)', borderColor: 'transparent' }
            : { color: 'var(--text-secondary)', borderColor: 'var(--border-color)' }

  const interactiveHover =
    variant === 'solid'
      ? 'hover:brightness-95'
      : tone === 'neutral'
        ? 'bg-transparent hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-overlay)]'
        : 'hover:brightness-95'

  const sz = SIZE_CLASSES[size]

  return (
    <button
      {...props}
      data-action-size={size}
      data-action-padding={padding}
      ref={ref}
      type={props.type ?? 'button'}
      disabled={disabled || busy}
      aria-busy={props['aria-busy'] ?? (busy || undefined)}
      className={`foundation-action-button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded border font-normal transition ${sz.text} ${sz.height} ${padding === 'none' ? 'p-0' : sz.pad} ${interactiveHover} disabled:cursor-not-allowed disabled:opacity-45 ${className}`.trim()}
      style={{ ...colors, ...style }}
    >
      {busy ? (
        <span className="grid">
          <span className="col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 opacity-0" aria-hidden="true">
            {children}
          </span>
          <span className="col-start-1 row-start-1">{busyLabel}</span>
        </span>
      ) : (
        children
      )}
    </button>
  )
})
