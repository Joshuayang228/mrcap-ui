import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { DropdownMenuItem } from './DropdownMenu'
import { Kbd } from './Tooltip'

export interface ContextMenuProps {
  items: readonly DropdownMenuItem[]
  children: ReactNode
  width?: number
  className?: string
}

/**
 * 统一 2.0 右键菜单（ContextMenu）。
 * 右键触发后经 Portal 挂载到 `--z-popover`，自动避开视口右/底边缘防截断。
 */
export function ContextMenu({
  items,
  children,
  width = 200,
  className = '',
}: ContextMenuProps) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const handleContextMenu = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    const estimatedHeight = Math.min(320, items.length * 36 + 16)
    const left = Math.max(8, Math.min(e.clientX, window.innerWidth - width - 8))
    const top = Math.max(8, Math.min(e.clientY, window.innerHeight - estimatedHeight - 8))
    setPos({ top, left })
  }

  useEffect(() => {
    if (!pos) return
    const close = () => setPos(null)
    const onDown = (e: MouseEvent) => {
      if (menuRef.current?.contains(e.target as Node)) return
      close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [pos])

  return (
    <div onContextMenu={handleContextMenu} className={className} data-foundation="context-menu-host">
      {children}
      {pos && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              data-foundation="context-menu"
              className="motion-popover fixed z-[var(--z-popover)] rounded-lg border p-1 shadow-lg"
              style={{
                top: pos.top,
                left: pos.left,
                width,
                background: 'var(--dropdown-bg)',
                borderColor: 'var(--border-color)',
              }}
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
                      setPos(null)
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
