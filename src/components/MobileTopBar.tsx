import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { IconButton } from './IconButton'

export interface MobileTopBarProps {
  title: ReactNode
  subtitle?: ReactNode
  onBack?: () => void
  backLabel?: string
  leading?: ReactNode
  trailing?: ReactNode
  bordered?: boolean
  sticky?: boolean
  className?: string
}

/**
 * 移动端顶部导航栏（MobileTopBar · 2.0）。
 * 自动避让 `env(safe-area-inset-top)`，提供 52px 标准触控高度与左右等宽槽位保证标题视觉居中。
 */
export function MobileTopBar({
  title,
  subtitle,
  onBack,
  backLabel = '返回',
  leading,
  trailing,
  bordered = true,
  sticky = true,
  className = '',
}: MobileTopBarProps) {
  return (
    <header
      data-foundation="mobile-top-bar"
      className={`${sticky ? 'sticky top-0 z-[var(--z-sticky)]' : ''} w-full shrink-0 backdrop-blur-md ${bordered ? 'border-b' : ''} ${className}`.trim()}
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        background: 'color-mix(in srgb, var(--card-bg) 92%, transparent)',
        borderColor: bordered ? 'var(--border-subtle)' : undefined,
      }}
    >
      <div className="grid min-h-[var(--mobile-top)] grid-cols-[minmax(var(--mobile-touch),auto)_1fr_minmax(var(--mobile-touch),auto)] items-center gap-2 px-2.5">
        <div className="flex items-center justify-start">
          {leading ??
            (onBack ? (
              <IconButton label={backLabel} size={44} onClick={onBack}>
                <ChevronLeft size={20} />
              </IconButton>
            ) : null)}
        </div>
        <div className="min-w-0 text-center">
          <div className="truncate text-[length:var(--type-title)] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {title}
          </div>
          {subtitle ? (
            <div className="truncate text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </div>
          ) : null}
        </div>
        <div className="flex items-center justify-end gap-1">{trailing}</div>
      </div>
    </header>
  )
}
