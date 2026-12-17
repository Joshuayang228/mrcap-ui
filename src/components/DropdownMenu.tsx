import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { computeViewportSafePosition } from './PopoverSurface'
import { Kbd } from './Tooltip'

export interface DropdownMenuItem {
  id: string
  label: string
  icon?: ReactNode
  shortcut?: string
  tone?: 'default' | 'danger'
  disabled?: boolean
  dividerBefore?: boolean
  onSelect: () => void
}

export interface DropdownMenuProps {
  trigger: ReactNode
  items: readonly DropdownMenuItem[]
  align?: 'start' | 'end'
  width?: number
  className?: string
}

/**
 * 统一 2.0 下拉菜单（DropdownMenu）。
 *
 * 背景：业务页经常手写 `absolute` 菜单导致被 `overflow-hidden` 裁切或贴边溢出。
 * 设计意图：经 Portal 挂载到 `--z-popover`，使用 2.0 圆角内缩菜单项（`p-1` + `rounded-md`），
 *           自动按视口边界翻转并支持点击外部与 Escape 关闭。
 */
export function DropdownMenu({
  trigger,
  items,
  align = 'start',
  width = 200,
  className = '',
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const updatePos = () => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const estimatedHeight = Math.min(320, items.length * 36 + 16)
    const computed = computeViewportSafePosition(rect, {
      width,
      estimatedHeight,
      preferredSide: 'bottom',
      gap: 6,
    })
    const left =
      align === 'end'
        ? Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))
        : computed.left
    setPos({ top: computed.top, left })
  }

  useEffect(() => {
    if (!open) return
    updatePos()
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onScroll = () => setOpen(false)
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', updatePos)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', updatePos)
    }
  }, [open, items.length, width, align])

  return (
    <div
      ref={triggerRef}
      className={`inline-flex ${className}`.trim()}
      onClick={() => setOpen((v) => !v)}
      data-foundation="dropdown-menu-trigger"
    >
      {trigger}
      {open && pos && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              data-foundation="dropdown-menu"
              className="motion-popover fixed z-[var(--z-popover)] rounded-lg border p-1 shadow-lg"
              style={{
                top: pos.top,
                left: pos.left,
                width,
                background: 'var(--dropdown-bg)',
                borderColor: 'var(--border-color)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {items.map((item) => (
                <div key={item.id}>
                  {item.dividerBefore ? (
                    <div className="my-1 h-px" style={{ background: 'var(--border-subtle)' }} />
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      if (item.disabled) return
                      setOpen(false)
                      item.onSelect()
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[length:var(--type-control)] transition hover:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45"
                    style={{
                      color: item.tone === 'danger' ? 'var(--danger)' : 'var(--text-primary)',
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {item.icon ? <span className="flex shrink-0 opacity-80" aria-hidden="true">{item.icon}</span> : null}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                  </button>
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
