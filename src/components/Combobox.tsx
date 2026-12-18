import { useOverlay } from '../shared/overlay'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from 'lucide-react'
import { computeViewportSafePosition } from './PopoverSurface'

export interface ComboboxOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface ComboboxProps {
  options: readonly ComboboxOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  ariaLabel?: string
  className?: string
}

/**
 * 可搜索下拉选择框（Combobox · 2.0）。
 * 适用于选项超过 8 项需要实时搜索过滤的场景，使用 Portal 挂载到 `--z-overlay-select`，支持键盘上下与回车选定。
 */
export function Combobox({
  options,
  value,
  onChange,
  placeholder = '请选择…',
  searchPlaceholder = '搜索选项…',
  emptyText = '无匹配项',
  disabled = false,
  ariaLabel,
  className = '',
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const [rect, setRect] = useState<{ top: number; left: number; width: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const selectedOption = useMemo(() => options.find((o) => o.value === value), [options, value])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.description?.toLowerCase().includes(q) ?? false),
    )
  }, [options, query])

  useOverlay(open, () => setOpen(false))

  useEffect(() => {
    setActiveIdx(0)
  }, [query, open])

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    const el = triggerRef.current
    if (el) {
      const box = el.getBoundingClientRect()
      const width = Math.max(box.width, 220)
      const pos = computeViewportSafePosition(box, {
        width,
        estimatedHeight: 260,
        preferredSide: 'bottom',
        gap: 6,
      })
      setRect({ top: pos.top, left: pos.left, width })
    }
    requestAnimationFrame(() => inputRef.current?.focus())

    const onDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  const commit = (opt: ComboboxOption) => {
    if (opt.disabled) return
    onChange(opt.value)
    setOpen(false)
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        data-foundation="combobox"
        className={`foundation-text-field foundation-text-field-outlined inline-flex h-9 w-full min-w-0 cursor-pointer items-center justify-between gap-2 px-3 text-left text-[length:var(--type-control)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
        style={{ color: selectedOption ? 'var(--text-primary)' : 'var(--text-muted)' }}
      >
        <span className="min-w-0 flex-1 truncate">{selectedOption?.label ?? placeholder}</span>
        <ChevronDown
          size={14}
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        />
      </button>

      {open && rect && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={panelRef}
              className="motion-popover fixed z-[var(--z-overlay-select)] overflow-hidden rounded-lg border p-1 shadow-lg"
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                background: 'var(--dropdown-bg)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div
                className="mb-1 flex items-center gap-2 border-b px-2 py-1.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <Search size={13} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing) return
                    if (e.key === 'ArrowDown') {
                      e.preventDefault()
                      setActiveIdx((idx) => Math.min(filtered.length - 1, idx + 1))
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault()
                      setActiveIdx((idx) => Math.max(0, idx - 1))
                    } else if (e.key === 'Enter' && filtered[activeIdx]) {
                      e.preventDefault()
                      commit(filtered[activeIdx])
                    }
                  }}
                  placeholder={searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent text-[length:var(--type-caption)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>
              <div role="listbox" data-foundation="select-options" className="max-h-56 overflow-y-auto scrollbar-hover">
                {filtered.length === 0 ? (
                  <div className="px-2.5 py-4 text-center text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
                    {emptyText}
                  </div>
                ) : (
                  filtered.map((opt, idx) => {
                    const selected = opt.value === value
                    const highlighted = idx === activeIdx
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        disabled={opt.disabled}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => commit(opt)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[length:var(--type-caption)] transition disabled:cursor-not-allowed disabled:opacity-45"
                        style={{
                          background: selected
                            ? 'var(--accent-subtle)'
                            : highlighted
                              ? 'var(--hover-overlay)'
                              : undefined,
                          color: selected ? 'var(--accent-fg)' : 'var(--text-primary)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium">{opt.label}</div>
                          {opt.description ? (
                            <div className="truncate text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                              {opt.description}
                            </div>
                          ) : null}
                        </div>
                        {selected ? <Check size={13} className="shrink-0" aria-hidden="true" /> : null}
                      </button>
                    )
                  })
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
