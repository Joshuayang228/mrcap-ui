import { useId, type ReactNode } from 'react'

export interface RadioGroupOption<T extends string = string> {
  value: T
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export interface RadioGroupProps<T extends string = string> {
  options: readonly RadioGroupOption<T>[]
  value: T
  onChange: (value: T) => void
  variant?: 'inline' | 'cards'
  ariaLabel?: string
  className?: string
}

/**
 * 统一单选组（RadioGroup · 2.0）。
 * 适用于 2–4 个互斥选项：支持紧凑行内态（`inline`）与带说明的卡片选择态（`cards`）。
 */
export function RadioGroup<T extends string = string>({
  options,
  value,
  onChange,
  variant = 'inline',
  ariaLabel,
  className = '',
}: RadioGroupProps<T>) {
  const groupName = useId()

  if (variant === 'cards') {
    return (
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        data-foundation="radio-group"
        className={`grid gap-2.5 sm:grid-cols-2 ${className}`.trim()}
      >
        {options.map((opt) => {
          const checked = opt.value === value
          return (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-md)] border p-3 transition ${opt.disabled ? 'cursor-not-allowed opacity-45' : 'hover:bg-[var(--hover-overlay)]'}`}
              style={{
                borderColor: checked ? 'var(--accent)' : 'var(--border-color)',
                background: checked ? 'var(--accent-subtle)' : 'var(--card-bg)',
                boxShadow: checked ? '0 0 0 2px var(--accent-subtle)' : undefined,
              }}
            >
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={checked}
                disabled={opt.disabled}
                onChange={() => !opt.disabled && onChange(opt.value)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
                style={{ accentColor: 'var(--accent-emphasis)' }}
              />
              <span className="min-w-0 space-y-0.5">
                <span className="block text-[length:var(--type-control)] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {opt.label}
                </span>
                {opt.description ? (
                  <span className="block text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                    {opt.description}
                  </span>
                ) : null}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-foundation="radio-group"
      className={`flex flex-wrap items-center gap-4 ${className}`.trim()}
    >
      {options.map((opt) => {
        const checked = opt.value === value
        return (
          <label
            key={opt.value}
            className={`inline-flex items-center gap-2 text-[length:var(--type-control)] ${opt.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'}`}
            style={{ color: 'var(--text-primary)' }}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={checked}
              disabled={opt.disabled}
              onChange={() => !opt.disabled && onChange(opt.value)}
              className="h-4 w-4 shrink-0 cursor-pointer"
              style={{ accentColor: 'var(--accent-emphasis)' }}
            />
            <span>{opt.label}</span>
          </label>
        )
      })}
    </div>
  )
}
