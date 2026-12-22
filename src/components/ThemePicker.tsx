import { Check } from 'lucide-react'
import { DESIGN_THEME_ASSETS, type ThemeId } from '../shared/design-asset-registry'

export interface ThemePickerProps {
  value: ThemeId
  onChange: (theme: ThemeId) => void
  compact?: boolean
  ariaLabel?: string
  className?: string
}

/** 选中态由宿主管理，预览、取消和持久化沿用各应用原有流程。 */
export function ThemePicker({ value, onChange, compact, ariaLabel = '界面主题', className = '' }: ThemePickerProps) {
  return (
    <div role="group" aria-label={ariaLabel} data-foundation="theme-picker"
      data-compact={compact || undefined} className={className}>
      <div>
        {DESIGN_THEME_ASSETS.map(theme => (
          <button key={theme.id} type="button" aria-pressed={value === theme.id}
            onClick={() => onChange(theme.id)}>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="flex h-5 w-5 shrink-0 overflow-hidden rounded-full border"
                style={{ borderColor: 'var(--border-color)' }}>
                <span className="w-1/2" style={{ background: theme.colors.app }} />
                <span className="w-1/2" style={{ background: theme.colors.accent }} />
              </span>
              <span className="whitespace-nowrap font-medium">{theme.labelZh}</span>
              <Check aria-hidden="true" size={14} className="ml-auto shrink-0"
                style={{ visibility: value === theme.id ? 'visible' : 'hidden', color: 'var(--accent-fg)' }} />
            </span>
            {!compact && <span className="mt-1.5 block text-[length:var(--type-label)]"
              style={{ color: 'var(--text-muted)' }}>{theme.descriptionZh}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}
