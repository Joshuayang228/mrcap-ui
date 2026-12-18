import type { ReactNode } from 'react'

export interface FloatingActionButtonProps {
  icon: ReactNode
  label: string
  extendedLabel?: string
  onClick: () => void
  disabled?: boolean
  /** 默认 fixed 悬浮于右下角；嵌入局部画布预览时可传 false 使用 absolute */
  fixed?: boolean
  /** 当页面底部有 BottomTabBar 时传 true 自动抬高避让 */
  aboveTabBar?: boolean
  className?: string
}

/**
 * 移动端悬浮主操作按钮（FloatingActionButton / FAB · 2.0）。
 * 52px 拇指热区，支持纯图标圆形与带短文字的扩展胶囊两种形态，自动避让安全区与底部导航栏。
 */
export function FloatingActionButton({
  icon,
  label,
  extendedLabel,
  onClick,
  disabled = false,
  fixed = true,
  aboveTabBar = false,
  className = '',
}: FloatingActionButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      data-foundation="fab"
      className={`${fixed ? 'fixed' : 'absolute'} right-5 z-[var(--z-floating)] inline-flex min-h-[var(--mobile-fab)] cursor-pointer items-center justify-center gap-2 rounded-full shadow-lg transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 ${
        extendedLabel ? 'px-5' : 'w-[var(--mobile-fab)]'
      } ${className}`.trim()}
      style={{
        bottom: aboveTabBar
          ? 'calc(var(--mobile-tabs) + 20px + env(safe-area-inset-bottom))'
          : 'calc(20px + env(safe-area-inset-bottom))',
        background: 'var(--accent-emphasis)',
        color: 'var(--bg-primary)',
      }}
    >
      <span className="flex shrink-0" aria-hidden="true">
        {icon}
      </span>
      {extendedLabel ? <span className="text-[length:var(--type-control)] font-medium whitespace-nowrap">{extendedLabel}</span> : null}
    </button>
  )
}
