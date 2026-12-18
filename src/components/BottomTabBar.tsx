import type { ReactNode } from 'react'

export interface BottomTabItem {
  id: string
  label: string
  icon: ReactNode
  badge?: number | boolean
  disabled?: boolean
}

export interface BottomTabBarProps {
  items: readonly BottomTabItem[]
  activeId: string
  onSelect: (id: string) => void
  ariaLabel?: string
  /** 是否使用 fixed 贴底（默认 sticky，方便在局部手机画布或整页视口均能自适应） */
  fixed?: boolean
  className?: string
}

/**
 * 移动端底部导航栏（BottomTabBar · 2.0）。
 * 自动避让 `env(safe-area-inset-bottom)`，每个导航项具备 ≥56px 触控高度与可选未读小红点/计数徽标。
 */
export function BottomTabBar({
  items,
  activeId,
  onSelect,
  ariaLabel = '底部导航',
  fixed = false,
  className = '',
}: BottomTabBarProps) {
  return (
    <nav
      aria-label={ariaLabel}
      data-foundation="bottom-tab-bar"
      className={`${fixed ? 'fixed inset-x-0 bottom-0' : 'sticky bottom-0'} z-[var(--z-sticky)] w-full shrink-0 border-t backdrop-blur-md ${className}`.trim()}
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: 'color-mix(in srgb, var(--card-bg) 94%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="grid min-h-[var(--mobile-tabs)] items-stretch"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, items.length)}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              aria-current={active ? 'page' : undefined}
              onClick={() => !item.disabled && onSelect(item.id)}
              className="relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 px-1 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ color: active ? 'var(--accent-fg)' : 'var(--text-muted)' }}
            >
              <span className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
                {item.icon}
                {item.badge === true ? (
                  <span
                    className="absolute top-0 right-0 h-2 w-2 rounded-full"
                    style={{ background: 'var(--danger)' }}
                  />
                ) : typeof item.badge === 'number' && item.badge > 0 ? (
                  <span
                    className="absolute -top-1 -right-2.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[length:var(--type-meta)] font-semibold leading-4 text-white"
                    style={{ background: 'var(--danger)' }}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </span>
              <span className={`max-w-full truncate text-[length:var(--type-meta)] leading-tight ${active ? 'font-semibold' : 'font-normal'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
