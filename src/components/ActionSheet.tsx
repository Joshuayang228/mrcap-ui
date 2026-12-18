import { OverlayParent, useOverlay } from '../shared/overlay'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export interface ActionSheetAction {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  tone?: 'default' | 'danger'
  disabled?: boolean
  onSelect: () => void
}

export interface ActionSheetProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  actions: readonly ActionSheetAction[]
  cancelLabel?: string
  /** 仅在父级 `relative` 容器内渲染，适合手机预览框等局部画布 */
  contained?: boolean
}

/**
 * 移动端底部操作菜单（ActionSheet · 2.0 · iOS 悬浮双卡风格）。
 *
 * 背景：避免把 ActionSheet 套在大白 Drawer 壳里造成“壳套壳”的厚重感。
 * 设计意图：底部直接浮出两张独立圆角白卡（上方操作组 + 标准组间隙 + 独立取消按钮），
 *           默认纯文字居中、行间内缩分割线、危险项红字区分，自动避让底部安全区。
 */
export function ActionSheet({
  open,
  onClose,
  title,
  description,
  actions,
  cancelLabel = '取消',
  contained = false,
}: ActionSheetProps) {
  const { layer, ref, raised } = useOverlay(open, onClose, true, contained)

  if (!open || (!contained && typeof document === 'undefined')) return null

  const sheet = (
    <OverlayParent.Provider value={layer}>
      <div
        className={`${contained ? 'absolute' : 'fixed'} inset-0 ${raised ? 'z-[var(--z-overlay-select)]' : 'z-[var(--z-drawer)]'} flex items-end justify-center bg-black/35 px-2.5`}
        style={{
          paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom))',
        }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
        data-foundation="action-sheet-backdrop"
      >
        <div
          ref={ref} tabIndex={-1} role="dialog"
          aria-modal="true"
          aria-label={typeof title === 'string' ? title : '操作菜单'}
          data-foundation="action-sheet"
          className="flex max-h-full w-full max-w-md flex-col gap-[var(--mobile-group-gap)]"
        >
          <div
            className="min-h-0 overflow-y-auto overscroll-contain rounded-[var(--radius-card)] backdrop-blur-xl"
            style={{ background: 'color-mix(in srgb, var(--card-bg) 94%, transparent)' }}
          >
            {(title || description) ? (
              <div className="space-y-1 px-[var(--mobile-inset)] py-3.5 text-center">
                {title ? (
                  <div className="text-[length:var(--type-caption)] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {title}
                  </div>
                ) : null}
                {description ? (
                  <div className="text-[length:var(--type-meta)] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {description}
                  </div>
                ) : null}
              </div>
            ) : null}

            {actions.map((action, idx) => {
              const showDivider = idx > 0 || Boolean(title || description)
              return (
                <button
                  key={action.id}
                  type="button"
                  disabled={action.disabled}
                  onClick={() => {
                    if (action.disabled) return
                    onClose()
                    action.onSelect()
                  }}
                  className="relative flex min-h-[var(--mobile-action)] w-full cursor-pointer items-center justify-center gap-2 px-[var(--mobile-inset)] py-3 text-center transition hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45"
                  style={{
                    color: action.tone === 'danger' ? 'var(--danger)' : 'var(--text-primary)',
                  }}
                >
                  {showDivider ? (
                    <span
                      className="pointer-events-none absolute top-0 right-0 left-0 h-[0.5px]"
                      style={{ background: 'color-mix(in srgb, var(--border-color) 55%, transparent)' }}
                      aria-hidden="true"
                    />
                  ) : null}
                  {action.icon ? <span className="flex shrink-0" aria-hidden="true">{action.icon}</span> : null}
                  <span className="min-w-0 break-words">
                    <span className="block text-[length:var(--type-title)] font-normal leading-[1.5]">{action.label}</span>
                    {action.description ? (
                      <span className="mt-[var(--mobile-text-gap)] block text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                        {action.description}
                      </span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[var(--mobile-action)] w-full cursor-pointer items-center shrink-0 justify-center rounded-[var(--radius-card)] text-[length:var(--type-title)] font-semibold transition hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)]"
            style={{
              background: 'var(--card-bg)',
              color: 'var(--text-primary)',
            }}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </OverlayParent.Provider>
  )

  return contained ? sheet : createPortal(sheet, document.body)
}
