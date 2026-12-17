import type { ReactNode } from 'react'
import { Drawer } from './Drawer'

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
}

/**
 * 移动端底部操作菜单（ActionSheet · 2.0）。
 * 基于 `Drawer side="bottom"`，自动处理安全区、48px 触控行高、危险红项与底部独立取消按钮。
 */
export function ActionSheet({
  open,
  onClose,
  title,
  description,
  actions,
  cancelLabel = '取消',
}: ActionSheetProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="bottom"
      ariaLabel={typeof title === 'string' ? title : '操作菜单'}
    >
      <div className="space-y-3" data-foundation="action-sheet">
        {(title || description) ? (
          <div className="space-y-0.5 px-1 text-center">
            {title ? (
              <div className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                {title}
              </div>
            ) : null}
            {description ? (
              <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                {description}
              </div>
            ) : null}
          </div>
        ) : null}

        <div
          className="overflow-hidden rounded-[var(--radius-card)] border"
          style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
        >
          {actions.map((action, idx) => (
            <button
              key={action.id}
              type="button"
              disabled={action.disabled}
              onClick={() => {
                if (action.disabled) return
                onClose()
                action.onSelect()
              }}
              className={`flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 px-4 py-3 text-center transition active:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45 ${
                idx > 0 ? 'border-t' : ''
              }`}
              style={{
                borderColor: 'var(--border-subtle)',
                color: action.tone === 'danger' ? 'var(--danger)' : 'var(--text-primary)',
              }}
            >
              {action.icon ? <span className="flex shrink-0" aria-hidden="true">{action.icon}</span> : null}
              <span className="min-w-0">
                <span className="block text-[14px] font-medium">{action.label}</span>
                {action.description ? (
                  <span className="block text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                    {action.description}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[var(--radius-card)] border text-[14px] font-medium transition active:bg-[var(--hover-overlay)]"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--card-bg)',
            color: 'var(--text-secondary)',
          }}
        >
          {cancelLabel}
        </button>
      </div>
    </Drawer>
  )
}
