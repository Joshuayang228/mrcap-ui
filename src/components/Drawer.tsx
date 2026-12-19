import { OverlayParent, useOverlay } from '../shared/overlay'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { IconButton } from './IconButton'

export type DrawerSide = 'right' | 'left' | 'bottom'
/** 底部抽屉（BottomSheet）标准三档层高：compact（贴合内容，上限 50%）/ half（半屏 55%）/ tall（大半屏 82%） */
export type DrawerDetent = 'compact' | 'half' | 'tall'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  side?: DrawerSide
  /** 仅 `side="bottom"` 生效的层高档位，默认 `half`（55% 黄金半屏） */
  detent?: DrawerDetent
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  /** 仅在父级 `relative` 容器内渲染（不 Portal 到 body），适合分栏面板与手机预览框 */
  contained?: boolean
  widthClassName?: string
  ariaLabel?: string
  children: ReactNode
}

/**
 * 统一抽屉与移动端底部 BottomSheet（Drawer · 2.0）。
 *
 * 背景：桌面端侧滑详情与移动端底部操作面板共用同一模态遮罩与安全区机制。
 * 设计意图：通过 `side="right" | "left" | "bottom"` 一套原语覆盖三端场景，挂载于 `--z-drawer`，
 *           底部形态通过 `detent`（compact / half / tall）固化标准层高，避免内容少时缩成生硬短条。
 */
export function Drawer({
  open,
  onClose,
  side = 'right',
  detent = 'half',
  title,
  description,
  footer,
  closeOnBackdrop = true,
  closeOnEscape = true,
  contained = false,
  widthClassName = 'w-full max-w-md',
  ariaLabel,
  children,
}: DrawerProps) {
  const { layer, ref, modalZIndex } = useOverlay(open, closeOnEscape ? onClose : undefined, true, contained)

  if (!open || (!contained && typeof document === 'undefined')) return null

  const isBottom = side === 'bottom'
  const alignClass = isBottom
    ? 'items-end justify-center'
    : side === 'left'
      ? 'items-stretch justify-start'
      : 'items-stretch justify-end'

  const bottomHeightClass = contained
    ? detent === 'tall'
      ? 'h-[82%]'
      : detent === 'compact'
        ? 'max-h-[50%]'
        : 'h-[55%]'
    : detent === 'tall'
      ? 'h-[82dvh]'
      : detent === 'compact'
        ? 'max-h-[50dvh]'
        : 'h-[55dvh]'

  const panelShapeClass = isBottom
    ? `${contained ? 'w-full' : 'w-full max-w-2xl'} ${bottomHeightClass} rounded-t-[var(--radius-overlay)] border-t`
    : `${widthClassName} h-full ${side === 'left' ? 'border-r' : 'border-l'}`

  const overlay = (
    <OverlayParent.Provider value={layer}>
      <div
        className={`${contained ? 'absolute' : 'fixed'} inset-0 z-[var(--z-drawer)] flex ${alignClass} backdrop-blur-xs`}
        style={{
          background: 'color-mix(in srgb, var(--bg-primary) 42%, rgba(0,0,0,0.34))',
          zIndex: modalZIndex,
        }}
        onMouseDown={(e) => {
          if (closeOnBackdrop && e.target === e.currentTarget) onClose()
        }}
        data-foundation="drawer-backdrop"
      >
        <div
          ref={ref} tabIndex={-1} role="dialog"
          aria-modal="true"
          aria-label={ariaLabel ?? (typeof title === 'string' ? title : '抽屉面板')}
          data-foundation="drawer"
          data-detent={isBottom ? detent : undefined}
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
              <span className="h-1 w-9 rounded-full" style={{ background: 'var(--border-color)' }} />
            </div>
          ) : null}

          {(title || description) ? (
            <div
              className={`flex items-start justify-between gap-3 ${isBottom ? 'px-[var(--mobile-inset)] pt-1.5 pb-3' : 'border-b px-5 py-4'}`}
              style={{ borderColor: isBottom ? undefined : 'var(--border-subtle)' }}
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
              <IconButton data-foundation="drawer-close" label="关闭" size={isBottom ? 44 : 28} onClick={onClose}>
                <X size={15} />
              </IconButton>
            </div>
          ) : null}

          <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-hover ${isBottom ? 'px-[var(--mobile-inset)] py-1' : 'px-5 py-4'}`}>
            {children}
          </div>

          {footer ? (
            <div
              className={isBottom ? 'px-[var(--mobile-inset)] pt-3 pb-5' : 'border-t px-5 py-3.5'}
              style={isBottom ? undefined : { borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
            >
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </OverlayParent.Provider>
  )

  return contained ? overlay : createPortal(overlay, document.body)
}
