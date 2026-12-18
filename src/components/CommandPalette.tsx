import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { ModalShell } from './ModalShell'
import { Kbd } from './Tooltip'

export interface CommandPaletteItem {
  id: string
  label: string
  group?: string
  description?: string
  icon?: ReactNode
  shortcut?: string
  keywords?: string[]
  onSelect: () => void
}

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  items: readonly CommandPaletteItem[]
  placeholder?: string
  emptyText?: string
  ariaLabel?: string
}

/**
 * 全局命令面板（CommandPalette · ⌘K）。
 * 复用 ModalShell 层级与 Esc 关闭行为，支持关键词模糊过滤、上下方向键导航与回车执行（带中文 IME 保护）。
 */
export function CommandPalette({
  open,
  onClose,
  items,
  placeholder = '输入命令或搜索动作…',
  emptyText = '没有找到匹配的命令',
  ariaLabel = '命令面板',
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => {
      const haystack = [item.label, item.group, item.description, ...(item.keywords ?? [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [items, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIdx(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  const execute = (item: CommandPaletteItem) => {
    onClose()
    item.onSelect()
  }

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      ariaLabel={ariaLabel}
      panelClassName="w-full max-w-lg overflow-hidden p-0"
    >
      <div
        className="flex items-center gap-2.5 border-b px-4 py-3"
        style={{ borderColor: 'var(--border-subtle)' }}
        data-foundation="command-palette"
      >
        <Search size={15} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIdx((i) => Math.min(filtered.length - 1, i + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIdx((i) => Math.max(0, i - 1))
            } else if (e.key === 'Enter' && filtered[activeIdx]) {
              e.preventDefault()
              execute(filtered[activeIdx])
            }
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-[length:var(--type-body)] outline-none placeholder:text-[var(--text-muted)]"
          style={{ color: 'var(--text-primary)' }}
        />
        <Kbd>Esc</Kbd>
      </div>

      <div className="max-h-80 overflow-y-auto p-1.5 scrollbar-hover" role="listbox">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
            {emptyText}
          </div>
        ) : (
          filtered.map((item, idx) => {
            const active = idx === activeIdx
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => execute(item)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition"
                style={{
                  background: active ? 'var(--accent-subtle)' : undefined,
                  color: active ? 'var(--accent-fg)' : 'var(--text-primary)',
                }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {item.icon ? <span className="flex shrink-0 opacity-80" aria-hidden="true">{item.icon}</span> : null}
                  <div className="min-w-0">
                    <div className="truncate text-[length:var(--type-control)] font-medium">{item.label}</div>
                    {item.description ? (
                      <div className="truncate text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                        {item.description}
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {item.group ? (
                    <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                      {item.group}
                    </span>
                  ) : null}
                  {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                </div>
              </button>
            )
          })
        )}
      </div>
    </ModalShell>
  )
}
