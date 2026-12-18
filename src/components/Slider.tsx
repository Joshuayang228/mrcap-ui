import { useId } from 'react'

export interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  unit?: string
  showValue?: boolean
  disabled?: boolean
  className?: string
}

/**
 * 统一主题化滑块（Slider · 2.0）。
 * 自动关联 label、等宽数值读数与主题强调色，适用于透明度、语速、温度等连续数值调节。
 */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit = '',
  showValue = true,
  disabled = false,
  className = '',
}: SliderProps) {
  const id = useId()

  return (
    <div className={`w-full min-w-0 space-y-1.5 ${className}`.trim()} data-foundation="slider">
      {(label || showValue) ? (
        <div className="flex items-center justify-between gap-2 text-[length:var(--type-caption)]">
          {label ? (
            <label htmlFor={id} className="font-medium" style={{ color: 'var(--text-primary)' }}>
              {label}
            </label>
          ) : (
            <span />
          )}
          {showValue ? (
            <output htmlFor={id} className="font-mono text-[length:var(--type-caption)] tabular-nums" style={{ color: 'var(--accent-fg)' }}>
              {value}
              {unit}
            </output>
          ) : null}
        </div>
      ) : null}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-[var(--accent-emphasis)] disabled:cursor-not-allowed disabled:opacity-45"
      />
    </div>
  )
}
