import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

export interface ResizeHandleProps {
  orientation?: 'vertical' | 'horizontal'
  onResize: (deltaPx: number) => void
  onResizeEnd?: () => void
  /** 宿主控制实际尺寸及边界，供读屏报告当前值。 */
  range?: { min: number; max: number; value: number }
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
  range,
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
      aria-valuemin={range?.min}
      aria-valuemax={range?.max}
      aria-valuenow={range?.value}
      tabIndex={0}
      onKeyDown={event => {
        if (dragging || event.altKey || event.ctrlKey || event.metaKey) return
        const decrease = isVertical ? 'ArrowLeft' : 'ArrowUp'
        const increase = isVertical ? 'ArrowRight' : 'ArrowDown'
        if (event.key !== decrease && event.key !== increase) return
        event.preventDefault()
        // 与指针共用增量协议，宿主决定边界。一次按键完成一次调整。
        onResize((event.key === increase ? 1 : -1) * (event.shiftKey ? 1 : 10))
        onResizeEnd?.()
      }}
      data-foundation="resize-handle"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`group relative shrink-0 select-none touch-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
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
