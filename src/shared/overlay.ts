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
      .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[hidden], [inert], [aria-hidden="true"]') && el.getClientRects().length)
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
  // 背景：React 提交阶段子节点的 autoFocus 先于父级 useLayoutEffect 执行，直接读 activeElement 会误捕弹窗内部节点；
  //       同时并发中止渲染与 StrictMode 双重 effect 可能污染渲染期标记或把 autoFocus 焦点顶回弹窗外壳。
  // 设计意图：仅在尚未提交打开状态（committedOpenRef 为 false）且焦点不在弹窗内时捕获外部触发元素，
  //           并在 StrictMode 模拟清理/重挂期间保留弹窗内原有聚焦节点，真实关闭时再归还外部焦点。
  // 关键约束：committedOpenRef 仅在 useLayoutEffect 中更新，避免并发废弃渲染污染状态；兼容 SSR。
  const previousRef = useRef<Element | null>(null)
  const committedOpenRef = useRef(false)
  const strictFocusRef = useRef<HTMLElement | null>(null)
  if (open && !committedOpenRef.current && typeof document !== 'undefined') {
    const active = document.activeElement
    if (!ref.current?.contains(active)) previousRef.current = active
  }
  useLayoutEffect(() => { layer.dismiss = dismiss }, [layer, dismiss])
  useLayoutEffect(() => {
    if (!open) {
      committedOpenRef.current = false
      previousRef.current = null
      strictFocusRef.current = null
      return
    }
    committedOpenRef.current = true
    const previous = previousRef.current ?? document.activeElement
    const resumeFocus = strictFocusRef.current
    strictFocusRef.current = null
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
    if (layer.dialog && child < 0) {
      if (resumeFocus && layer.dialog.contains(resumeFocus)) {
        resumeFocus.focus({ preventScroll: true })
      } else if (!layer.dialog.contains(document.activeElement)) {
        layer.dialog.focus({ preventScroll: true })
      }
    }
    return () => {
      committedOpenRef.current = false
      const innerFocused =
        layer.dialog && document.activeElement instanceof HTMLElement && layer.dialog.contains(document.activeElement)
          ? document.activeElement
          : null
      if (lock && --lockCount === 0) document.body.style.overflow = previousOverflow
      const wasTop = stack.at(-1) === layer
      stack.splice(stack.indexOf(layer), 1)
      if (!stack.length) window.removeEventListener('keydown', handleKey)
      if (wasTop && modal && previous instanceof HTMLElement && previous.isConnected) {
        strictFocusRef.current = innerFocused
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
