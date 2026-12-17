import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

export interface ResizeHandleProps {
  orientation?: 'vertical' | 'horizontal'
  onResize: (deltaPx: number) => void
  onResizeEnd?: () => void
  ariaLabel?: string
  className?: string
}

/**
 * 统一分栏拖拽手柄（ResizeHandle）。
 * 平时保持极细隐形热区，悬停或拖拽时柔和显色，支持指针捕获保证快速拖拽不脱手。
 */
export function ResizeHandle({
  orientation = 'vertical',
  onResize,
  onResizeEnd,
  ariaLabel = '调整分栏大小',
  className = '',
}: ResizeHandleProps) {
  const [dragging, setDragging] = useState(false)
  const lastPosRef = useRef(0)

  const isVertical = orientation === 'vertical'

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    lastPosRef.current = isVertical ? e.clientX : e.clientY
    setDragging(true)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const current = isVertical ? e.clientX : e.clientY
    const delta = current - lastPosRef.current
    if (delta !== 0) {
      lastPosRef.current = current
      onResize(delta)
    }
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    setDragging(false)
    onResizeEnd?.()
  }

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={ariaLabel}
      tabIndex={0}
      data-foundation="resize-handle"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`group relative shrink-0 select-none touch-none ${
        isVertical ? 'w-2 cursor-col-resize' : 'h-2 cursor-row-resize'
      } ${className}`.trim()}
    >
      <span
        className={`pointer-events-none absolute rounded-full transition-colors ${
          isVertical ? 'inset-y-0 left-1/2 w-[2px] -translate-x-1/2' : 'inset-x-0 top-1/2 h-[2px] -translate-y-1/2'
        }`}
        style={{
          background: dragging ? 'var(--accent)' : 'var(--border-subtle)',
        }}
      />
    </div>
  )
}
