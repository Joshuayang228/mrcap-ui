import { useOverlay } from '../shared/overlay'
/**
 * 统一主题化下拉选择框（SelectField）。
 *
 * 背景：原生 HTML `<select>` 在 Windows Chromium/WebView 下存在两类顽固缺陷：
 * 1) 点击会弹出 Win32 原生蓝底（#0078D7）系统菜单，与圆角、卡片底色及主题主色严重割裂；
 * 2) 即使声明 `appearance: none`，部分 Chromium/WebView 仍会在内容区绘制原生黑三角 `▼` 且文字贴顶不居中，
 *    与自定义箭头叠加形成双箭头错位。
 * 设计意图：以主题化 `<button role="combobox">` 作为唯一可见触发器（彻底避免原生 `<select>` 视觉怪癖，
 * 保证文字垂直居中、单箭头且跟随语义色），同时保留 `sr-only` 真实 `<select>` 承载 `<option>`/`<optgroup>`
 * 与原生 `change` 事件及 `forwardRef<HTMLSelectElement>` 契约；点击触发器后由 Portal 渲染圆角浮层菜单。
 * 关键约束：不引入外层包裹 div，`<button>` 置于 `<select>` 之前以保证 `<label>` 点击指向可见触发器；
 * 组件卸载或外部点击/Escape/滚动时自动关闭浮层。
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useId,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type SelectHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'

interface ParsedOption {
  value: string
  label: string
  disabled: boolean
  group?: string
}

interface MenuRect {
  top: number
  left: number
  width: number
  openUpward: boolean
  maxHeight: number
}

export const SelectField = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function SelectField(
    {
      className = '',
      style,
      onMouseDown,
      onClick,
      onChange,
      disabled,
      required,
      autoFocus,
      tabIndex,
      title,
      children,
      value,
      defaultValue,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      'aria-required': ariaRequired,
      ...props
    },
    forwardedRef,
  ) {
    const innerRef = useRef<HTMLSelectElement | null>(null)
    const triggerRef = useRef<HTMLButtonElement | null>(null)
    useImperativeHandle(forwardedRef, () => innerRef.current as HTMLSelectElement)

    const listId = useId()
    const [active, setActive] = useState(-1)
    const menuRef = useRef<HTMLDivElement | null>(null)
    const [requested, setOpen] = useState(false)
    const open = requested && !disabled
    useLayoutEffect(() => {
      if (disabled) setOpen(false)
    }, [disabled])
    useOverlay(open, () => setOpen(false))
    const [options, setOptions] = useState<ParsedOption[]>([])
    const [currentValue, setCurrentValue] = useState<string>('')
    const [selectedLabel, setSelectedLabel] = useState<string>('')
    const [menuRect, setMenuRect] = useState<MenuRect | null>(null)

    const syncSelectedLabel = useCallback(() => {
      const el = innerRef.current
      if (!el) return
      const activeOpt = el.options[el.selectedIndex]
      setCurrentValue(el.value)
      setSelectedLabel(activeOpt?.text ?? '')
    }, [])

    useLayoutEffect(() => {
      syncSelectedLabel()
    }, [value, defaultValue, children, syncSelectedLabel])

    // reset 事件先于浏览器还原选项。等待默认动作完成后再读值，尊重 preventDefault。
    useEffect(() => {
      const el = innerRef.current
      const form = el?.form
      if (!form || !el) return
      const reset = (event: Event) => queueMicrotask(() => {
        if (event.defaultPrevented || innerRef.current !== el) return
        if (value != null && !Array.isArray(value)) el.value = String(value)
        setOpen(false)
        syncSelectedLabel()
      })
      form.addEventListener('reset', reset)
      return () => form.removeEventListener('reset', reset)
    }, [props.form, value, syncSelectedLabel])

    useLayoutEffect(() => {
      if (open && active >= 0) document.getElementById(listId + '-' + active)?.scrollIntoView?.({ block: 'nearest' })
    }, [active, open, listId])

    const parseDomOptions = useCallback((el: HTMLSelectElement): ParsedOption[] => {
      return Array.from(el.options).map((opt) => {
        const parent = opt.parentElement
        const group = parent && parent.tagName === 'OPTGROUP'
          ? (parent as HTMLOptGroupElement).label || undefined
          : undefined
        return {
          value: opt.value,
          label: opt.text,
          disabled: opt.disabled || (parent?.tagName === 'OPTGROUP' && (parent as HTMLOptGroupElement).disabled),
          group,
        }
      })
    }, [])

    const syncFromDom = useCallback(() => {
      const el = innerRef.current
      const triggerEl = triggerRef.current
      if (!el || !triggerEl) return
      const list = parseDomOptions(el)
      setOptions(list)
      setActive(list[el.selectedIndex]?.disabled ? -1 : el.selectedIndex)
      setCurrentValue(el.value)
      setSelectedLabel(el.options[el.selectedIndex]?.text ?? '')
      const rect = triggerEl.getBoundingClientRect()
      const groupCount = new Set(list.map((o) => o.group).filter(Boolean)).size
      const estimatedHeight = Math.min(340, Math.max(44, list.length * 32 + groupCount * 24 + 12))
      const spaceBelow = window.innerHeight - rect.bottom - 12
      const spaceAbove = rect.top - 12
      const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow
      const maxHeight = Math.max(120, Math.min(340, openUpward ? spaceAbove : spaceBelow))
      setMenuRect({
        top: openUpward ? rect.top - 4 : rect.bottom + 4,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(rect.width, 160) - 8)),
        width: Math.max(rect.width, 160),
        openUpward,
        maxHeight,
      })
    }, [parseDomOptions])

    // 下拉展开期间若宿主异步更新 <option> 列表，同步刷新选项与高亮索引，避免展示过期快照。
    useLayoutEffect(() => {
      if (!open) return
      const el = innerRef.current
      if (!el) return
      const list = parseDomOptions(el)
      // 异步刷新可能重排选项。高亮按值跟随，原项消失时退回原生选择。
      const highlighted = options[active]?.value
      const next = list.findIndex(opt => opt.value === highlighted && !opt.disabled)
      setOptions(list)
      setActive(next >= 0 ? next : list[el.selectedIndex]?.disabled ? -1 : el.selectedIndex)
    }, [open, children, parseDomOptions])

    const toggleOpen = useCallback(() => {
      if (disabled) return
      if (open) {
        setOpen(false)
      } else {
        syncFromDom()
        setOpen(true)
      }
    }, [disabled, open, syncFromDom])

    const handleTriggerMouseDown = (e: ReactMouseEvent<HTMLButtonElement>) => {
      onMouseDown?.(e as unknown as ReactMouseEvent<HTMLSelectElement>)
    }

    const handleTriggerClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
      onClick?.(e as unknown as ReactMouseEvent<HTMLSelectElement>)
      if (e.defaultPrevented || disabled) return
      toggleOpen()
    }

    const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return
      if (open && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        if (options[active] && !options[active].disabled) selectValue(options[active].value)
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        if (!open) {
          syncFromDom()
          setOpen(true)
          return
        }
        const step = e.key === 'ArrowUp' || e.key === 'End' ? -1 : 1
        const start = e.key === 'Home' ? -1 : e.key === 'End' || (active < 0 && step < 0) ? options.length : active
        for (let i = start + step; i >= 0 && i < options.length; i += step) {
          if (!options[i].disabled) {
            setActive(i)
            break
          }
        }
      }
    }

    const selectValue = (nextVal: string) => {
      const el = innerRef.current
      setOpen(false)
      if (disabled || !el || el.value === nextVal) return
      const nativeSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set
      if (nativeSetter) {
        nativeSetter.call(el, nextVal)
      } else {
        el.value = nextVal
      }
      el.dispatchEvent(new Event('change', { bubbles: true }))
      triggerRef.current?.focus()
    }

    useEffect(() => {
      if (!open) return
      const handlePointerDown = (e: globalThis.MouseEvent) => {
        const target = e.target as Node | null
        if (!target) return
        if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
        setOpen(false)
      }
      const handleKeyDown = (e: globalThis.KeyboardEvent) => {
        if (e.key === 'Tab') {
          setOpen(false)
        }
      }
      const handleScrollOrResize = (e: Event) => {
        if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) return
        setOpen(false)
      }
      // 捕获阶段监听外部点击，避免 PopoverSurface 等父容器在冒泡阶段 stopPropagation 时拦截关闭。
      document.addEventListener('mousedown', handlePointerDown, true)
      document.addEventListener('keydown', handleKeyDown)
      window.addEventListener('resize', handleScrollOrResize)
      window.addEventListener('scroll', handleScrollOrResize, true)
      return () => {
        document.removeEventListener('mousedown', handlePointerDown, true)
        document.removeEventListener('keydown', handleKeyDown)
        window.removeEventListener('resize', handleScrollOrResize)
        window.removeEventListener('scroll', handleScrollOrResize, true)
      }
    }, [open])

    return (
      <>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && active >= 0 ? listId + '-' + active : undefined}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired ?? (required ? true : undefined)}
          title={title}
          tabIndex={tabIndex}
          autoFocus={autoFocus}
          disabled={disabled}
          onMouseDown={handleTriggerMouseDown}
          onClick={handleTriggerClick}
          onKeyDown={handleTriggerKeyDown}
          className={`foundation-select-field theme-input inline-flex min-h-8 min-w-0 w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 text-left text-[length:var(--type-caption)] outline-none transition disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
          style={style}
        >
          <span className="min-w-0 flex-1 truncate">{selectedLabel}</span>
          <ChevronDown
            size={14}
            className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
            style={{ color: 'var(--text-muted)' }}
          />
        </button>
        <select
          {...props}
          ref={innerRef}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          onChange={(e) => {
            onChange?.(e)
            // 宿主可以拒绝受控变更。待 React 恢复最终值再读取，避免短暂显示被拒绝的文案。
            if (value === undefined) syncSelectedLabel()
            else queueMicrotask(syncSelectedLabel)
          }}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        >
          {children}
        </select>
        {open && menuRect && typeof document !== 'undefined'
          ? createPortal(
              <div
                ref={menuRef}
                role="listbox" id={listId} data-foundation="select-options"
                aria-label={ariaLabel || (ariaLabelledBy ? undefined : '下拉选项')}
                aria-labelledby={ariaLabel ? undefined : ariaLabelledBy}
                data-testid="select-field-popover"
                onMouseDown={(e) => {
                  // 背景：SelectField 嵌在 PopoverSurface 内时，选项浮层经 Portal 挂到 body，不在父弹层 DOM 树中。
                  // 设计意图：阻断 mousedown 冒泡至 document，避免父弹层的外部点击关闭逻辑抢先卸载 SelectField。
                  // 关键约束：仅阻断浮层内 mousedown，不拦截点击触发器或页面其他区域的外部点击。
                  e.stopPropagation()
                }}
                className="scrollbar-hover fixed z-[var(--z-overlay-select)] overflow-y-auto rounded-[var(--radius-md)] border p-1 shadow-lg backdrop-blur-md"
                style={{
                  top: menuRect.openUpward ? undefined : menuRect.top,
                  bottom: menuRect.openUpward ? window.innerHeight - menuRect.top : undefined,
                  left: menuRect.left,
                  width: menuRect.width,
                  maxHeight: menuRect.maxHeight,
                  background: 'color-mix(in srgb, var(--dropdown-bg, var(--card-bg)) 97%, transparent)',
                  borderColor: 'var(--border-color)',
                }}
              >
                {options.map((opt, idx) => {
                  const selected = opt.value === currentValue
                  const prevGroup = idx > 0 ? options[idx - 1].group : undefined
                  const showGroupHeader = Boolean(opt.group && opt.group !== prevGroup)
                  return (
                    <div key={`${opt.value}-${idx}`}>
                      {showGroupHeader && (
                        <div
                          className={`px-2.5 pb-1 text-[length:var(--type-meta)] font-medium ${idx > 0 ? 'mt-2 pt-1' : 'pt-1'}`}
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {opt.group}
                        </div>
                      )}
                      <button
                        type="button"
                        role="option" id={listId + '-' + idx} tabIndex={-1}
                        aria-selected={selected}
                        disabled={opt.disabled}
                        onMouseDown={(e) => {
                          // 防止按钮抢走 select 焦点导致外层表单 blur
                          e.preventDefault()
                        }}
                        onClick={() => {
                          if (!opt.disabled) selectValue(opt.value)
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-[length:var(--type-caption)] transition hover:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45"
                        style={{
                          background: idx === active ? 'var(--accent-subtle)' : undefined,
                          color: selected ? 'var(--accent-fg)' : 'var(--text-primary)',
                          fontWeight: selected ? 600 : 400,
                        }}
                      >
                        <span className="truncate">{opt.label}</span>
                        {selected && (
                          <Check
                            size={13}
                            strokeWidth={2.3}
                            className="shrink-0"
                            style={{ color: 'var(--accent-fg)' }}
                          />
                        )}
                      </button>
                    </div>
                  )
                })}
              </div>,
              document.body,
            )
          : null}
      </>
    )
  },
)
