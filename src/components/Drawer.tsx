import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { IconButton } from './IconButton'

export type DrawerSide = 'right' | 'left' | 'bottom'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  side?: DrawerSide
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  widthClassName?: string
  ariaLabel?: string
  children: ReactNode
}

/**
 * 统一抽屉与移动端底部 BottomSheet（Drawer · 2.0）。
 *
 * 背景：桌面端侧滑详情与移动端底部操作面板共用同一模态遮罩与安全区机制。
 * 设计意图：通过 `side="right" | "left" | "bottom"` 一套原语覆盖三端场景，挂载于 `--z-drawer`，
 *           自动避让 `env(safe-area-inset-top / bottom)`。
 */
export function Drawer({
  open,
  onClose,
  side = 'right',
  title,
  description,
  footer,
  closeOnBackdrop = true,
  closeOnEscape = true,
  widthClassName = 'w-full max-w-md',
  ariaLabel,
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open || !closeOnEscape) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, closeOnEscape, onClose])

  if (!open || typeof document === 'undefined') return null

  const isBottom = side === 'bottom'
  const alignClass = isBottom
    ? 'items-end justify-center'
    : side === 'left'
      ? 'items-stretch justify-start'
      : 'items-stretch justify-end'

  const panelShapeClass = isBottom
    ? 'w-full max-w-2xl max-h-[85dvh] rounded-t-[var(--radius-overlay)] border-t'
    : `${widthClassName} h-full border-${side === 'left' ? 'r' : 'l'}`

  return createPortal(
    <div
      className={`fixed inset-0 z-[var(--z-drawer)] flex ${alignClass} backdrop-blur-xs`}
      style={{ background: 'color-mix(in srgb, var(--bg-primary) 42%, rgba(0,0,0,0.34))' }}
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose()
      }}
      data-foundation="drawer-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel ?? (typeof title === 'string' ? title : '抽屉面板')}
        data-foundation="drawer"
        className={`flex flex-col overflow-hidden shadow-2xl ${panelShapeClass}`}
        style={{
          background: 'var(--card-bg)',
          borderColor: 'var(--border-color)',
          paddingTop: isBottom ? undefined : 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {isBottom ? (
          <div className="flex justify-center pt-2.5 pb-1" aria-hidden="true">
            <span className="h-1 w-10 rounded-full" style={{ background: 'var(--border-color)' }} />
          </div>
        ) : null}

        {(title || description) ? (
          <div
            className="flex items-start justify-between gap-3 border-b px-5 py-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="min-w-0 space-y-0.5">
              {title ? (
                <h2 className="text-[length:var(--type-title)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                  {description}
                </p>
              ) : null}
            </div>
            <IconButton label="关闭" onClick={onClose}>
              <X size={15} />
            </IconButton>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 scrollbar-hover">
          {children}
        </div>

        {footer ? (
          <div
            className="border-t px-5 py-3.5"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
