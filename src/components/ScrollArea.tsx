import { forwardRef, type HTMLAttributes } from 'react'

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** 是否保留稳定滚动条槽位，避免内容长度变化引起布局抖动 */
  stableGutter?: boolean
  /** 是否始终轻度显示滚动条（默认仅滚动或悬停热区时淡入） */
  alwaysVisible?: boolean
  /** 横向或双向滚动控制 */
  axis?: 'y' | 'x' | 'both'
}

/**
 * 统一滚动区域容器（ScrollArea）。
 * 复用 `styles.css` 全局 6px 隐形滚动条与 `.scrollbar-stable` / `.scrollbar-hover` 基线。
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  {
    stableGutter = true,
    alwaysVisible = false,
    axis = 'y',
    className = '',
    children,
    ...props
  },
  ref,
) {
  const overflowClass =
    axis === 'x'
      ? 'overflow-x-auto overflow-y-hidden'
      : axis === 'both'
        ? 'overflow-auto'
        : 'overflow-y-auto overflow-x-hidden'

  return (
    <div
      ref={ref}
      data-foundation="scroll-area"
      className={`min-h-0 min-w-0 scrollbar-hover ${overflowClass} ${stableGutter ? 'scrollbar-stable' : ''} ${alwaysVisible ? 'scrollbar-always' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  )
})
