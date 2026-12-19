import { createContext, useContext, useLayoutEffect, useMemo, useRef } from 'react'

interface Layer {
  parent: Layer | null
  dismiss?: () => void
  dialog: HTMLElement | null
}

export const OverlayParent = createContext<Layer | null>(null)
const stack: Layer[] = []
let lockCount = 0
let previousOverflow = ''
const focusable = 'button:enabled, input:enabled, textarea:enabled, select:enabled, a[href], [tabindex]'

function handleKey(event: KeyboardEvent) {
  const top = stack.at(-1)
  if (!top || event.defaultPrevented || event.isComposing) return
  if (event.key === 'Escape') {
    event.preventDefault()
    if (!event.repeat) top.dismiss?.()
  } else if (event.key === 'Tab' && top.dialog) {
    const targets = Array.from(top.dialog.querySelectorAll<HTMLElement>(focusable))
      .filter(el => el.tabIndex >= 0 && !el.closest('[hidden], [inert], [aria-hidden="true"]') && el.getClientRects().length)
    const first = targets[0] ?? top.dialog
    const last = targets.at(-1) ?? top.dialog
    if (!targets.includes(document.activeElement as HTMLElement) || document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const target = event.shiftKey ? last : first
      target.focus()
    }
  }
}

// Portal 改变 DOM 位置但保留 React 上下文。子层先挂载时把父层插在它前面，
// 回调更新不重排。禁止 Escape 的顶层也占位，防止误关下方编辑器。
export function useOverlay(open: boolean, dismiss?: () => void, modal = false, contained = false) {
  const parent = useContext(OverlayParent)
  const ref = useRef<HTMLDivElement>(null)
  const layer = useMemo<Layer>(() => ({ parent, dialog: null }), [parent])
  useLayoutEffect(() => { layer.dismiss = dismiss }, [layer, dismiss])
  useLayoutEffect(() => {
    if (!open) return
    const previous = document.activeElement
    // 局部画布不接管页面滚动。多个全局弹窗共享锁，最后一个卸载时恢复宿主内联值。
    const lock = modal && !contained
    if (lock && lockCount++ === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    const child = stack.findIndex(item => item.parent === layer)
    if (!stack.length) window.addEventListener('keydown', handleKey)
    stack.splice(child < 0 ? stack.length : child, 0, layer)
    layer.dialog = modal ? ref.current : null
    if (layer.dialog && child < 0 && !layer.dialog.contains(previous)) {
      layer.dialog.focus({ preventScroll: true })
    }
    return () => {
      if (lock && --lockCount === 0) document.body.style.overflow = previousOverflow
      const wasTop = stack.at(-1) === layer
      stack.splice(stack.indexOf(layer), 1)
      if (!stack.length) window.removeEventListener('keydown', handleKey)
      if (wasTop && modal && previous instanceof HTMLElement && previous.isConnected) {
        previous.focus({ preventScroll: true })
      }
      layer.dialog = null
    }
  }, [layer, open, modal, contained])

  // 局部画布已有独立层叠上下文，仅全局子弹层需要按嵌套深度提权，
  // 且保持在 --z-modal (80) ~ 89 区间，严格让位于 --z-overlay-select (90) 与 --z-toast (100)。
  let depth = 0
  if (!contained) {
    let cursor = parent
    while (cursor) {
      depth += 1
      cursor = cursor.parent
    }
  }
  const raised = depth > 0
  const modalZIndex = raised ? `calc(var(--z-modal) + ${Math.min(depth, 9)})` : undefined
  return { layer, ref, raised, modalZIndex }
}
