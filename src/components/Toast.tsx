import { useState, useEffect, useCallback, useRef, createContext, useContext } from 'react'
import { Check, CircleAlert, Info, X, XCircle } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastItem {
  id: number
  message: string
  type: ToastType
  durationMs: number
  onPresented?: () => void
  onClick?: () => void
}

export type ToastPreviewItem = Omit<ToastItem, 'durationMs'> & { durationMs?: number }

export interface ToastOptions {
  onPresented?: () => void
  onClick?: () => void
  durationMs?: number
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType, options?: ToastOptions) => void
}

/** 按文案长度与类型计算停留时长：短提示约 4s，长回复自动延长至最多 8.5s，报错至少 6.5s。 */
function resolveToastDuration(message: string, type: ToastType, explicitMs?: number): number {
  if (typeof explicitMs === 'number' && explicitMs > 0) return explicitMs
  const chars = Array.from(message.trim()).length
  const computed = Math.min(8500, Math.max(4000, 3200 + chars * 75))
  return type === 'error' ? Math.max(6500, computed) : computed
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} })

export function useToast() {
  return useContext(ToastContext)
}

let nextId = 0

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const toast = useCallback((message: string, type: ToastType = 'info', options?: ToastOptions) => {
    const id = ++nextId
    const durationMs = resolveToastDuration(message, type, options?.durationMs)
    setItems((prev) => [
      ...prev,
      { id, message, type, durationMs, onPresented: options?.onPresented, onClick: options?.onClick },
    ])
  }, [])

  const handleDismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed right-6 z-[var(--z-toast)] flex max-w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
        style={{ bottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
      >
        {items.map((item) => (
          <ToastBubble
            key={item.id}
            item={item}
            onDismiss={handleDismiss}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

const TYPE_STYLES: Record<ToastType, { border: string; background: string; color: string }> = {
  success: {
    border: 'color-mix(in srgb, var(--success) 38%, var(--border-color))',
    background: 'color-mix(in srgb, var(--success) 10%, var(--card-bg))',
    color: 'var(--success)',
  },
  error: {
    border: 'color-mix(in srgb, var(--danger) 42%, var(--border-color))',
    background: 'color-mix(in srgb, var(--danger) 10%, var(--card-bg))',
    color: 'var(--danger)',
  },
  warning: {
    border: 'color-mix(in srgb, var(--warning) 42%, var(--border-color))',
    background: 'color-mix(in srgb, var(--warning) 10%, var(--card-bg))',
    color: 'var(--warning)',
  },
  info: {
    border: 'color-mix(in srgb, var(--accent) 38%, var(--border-color))',
    background: 'color-mix(in srgb, var(--accent) 9%, var(--card-bg))',
    color: 'var(--accent-fg)',
  },
}

const TYPE_ICONS: Record<ToastType, typeof Check> = {
  success: Check,
  error: XCircle,
  warning: CircleAlert,
  info: Info,
}

export function ToastBubble({
  item,
  onDismiss,
  staticPreview = false,
}: {
  item: ToastPreviewItem
  onDismiss: (id: number) => void
  staticPreview?: boolean
}) {
  const [visible, setVisible] = useState(staticPreview)
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const element = useRef<HTMLDivElement>(null)
  const presented = useRef(false)
  const remainingRef = useRef(item.durationMs ?? resolveToastDuration(item.message, item.type))
  const startedAtRef = useRef<number>(0)
  const Icon = TYPE_ICONS[item.type]
  const style = TYPE_STYLES[item.type]

  useEffect(() => {
    if (staticPreview) {
      setVisible(true)
      return
    }
    const raf = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(raf)
  }, [staticPreview])

  // 支持按字数自适应停留 + 鼠标悬停暂停倒计时，移开后继续计时并平滑退场
  useEffect(() => {
    if (staticPreview) return
    if (hovered || focused) {
      setVisible(true)
      return
    }
    startedAtRef.current = Date.now()
    let removeTimer: ReturnType<typeof setTimeout> | undefined
    const hideTimer = setTimeout(() => {
      setVisible(false)
      removeTimer = setTimeout(() => onDismiss(item.id), 320)
    }, Math.max(800, remainingRef.current))
    return () => {
      clearTimeout(hideTimer)
      if (removeTimer) clearTimeout(removeTimer)
      const elapsed = Date.now() - startedAtRef.current
      remainingRef.current = Math.max(800, remainingRef.current - elapsed)
    }
  }, [staticPreview, hovered, focused, item.id, onDismiss])

  /**
   * 背景：加入 React 队列不代表提示已呈现，不能据此发送展示回执。
   * 设计意图：在可见样式提交后的绘制帧核对 DOM，回调只执行一次。
   * 关键约束：隐藏文档、已卸载或隔离静态样张不报呈现；回调不改变外观和关闭时机。
   */
  useEffect(() => {
    if (!visible || staticPreview || presented.current || !item.onPresented) return
    let frame = 0
    let cancelled = false
    const report = () => {
      frame = requestAnimationFrame(() => {
        const node = element.current
        if (cancelled || presented.current || !node?.isConnected || document.visibilityState !== 'visible') return
        if (!node.getBoundingClientRect().width || Number(getComputedStyle(node).opacity) <= 0) {
          report()
          return
        }
        presented.current = true
        item.onPresented?.()
      })
    }
    frame = requestAnimationFrame(report)
    const onVisibilityChanged = () => {
      cancelAnimationFrame(frame)
      if (document.visibilityState === 'visible') report()
    }
    document.addEventListener('visibilitychange', onVisibilityChanged)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibilityChanged)
    }
  }, [visible, staticPreview, item])

  return (
    <div
      ref={element}
      className={`pointer-events-auto flex items-start gap-2 rounded-lg border px-3.5 py-2.5 shadow-lg backdrop-blur-sm transition-all duration-300 ${item.onClick ? 'cursor-pointer hover:opacity-95' : ''} ${staticPreview ? 'w-full' : ''} ${visible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}
      style={{ borderColor: style.border, background: style.background, color: style.color }}
      role="status"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      onClick={() => item.onClick?.()}
    >
      <Icon size={15} strokeWidth={1.8} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 text-[length:var(--type-caption)] leading-5" style={{ color: 'var(--text-primary)' }}>
        {item.onClick ? (
          <button type="button" className="cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            onClick={event => { event.stopPropagation(); item.onClick?.() }}>
            {item.message}
          </button>
        ) : item.message}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDismiss(item.id)
        }}
        className={`mt-0.5 shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${staticPreview ? 'ml-auto' : ''}`}
        style={{ color: 'var(--text-muted)' }}
        aria-label="关闭通知"
      >
        <X size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Playground 只读预览：复用正式 ToastBubble，不触发全局通知。 */
export function ToastPreview({ items }: { items: ToastPreviewItem[] }) {
  const [visibleItems, setVisibleItems] = useState(items)

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {visibleItems.map((item) => (
        <ToastBubble
          key={item.id}
          item={item}
          onDismiss={(id) => setVisibleItems((current) => current.filter((entry) => entry.id !== id))}
          staticPreview
        />
      ))}
    </div>
  )
}
