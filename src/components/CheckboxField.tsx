import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

export interface CheckboxFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** 可选标签文案；传入时自动渲染整行可点击对齐标签，不传时保持独立复选框 */
  label?: ReactNode
  wrapperClassName?: string
}

/**
 * 统一主题化复选框（CheckboxField · 2.0）。
 * 保留原生 `<input type="checkbox">` 的键盘与表单语义；支持直接传 `label` 省去外部重复包裹。
 */
export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(function CheckboxField(
  { label, wrapperClassName = '', className = '', style, disabled, ...props },
  ref,
) {
  const input = (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      disabled={disabled}
      className={`h-[16px] w-[16px] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 ${className}`.trim()}
      style={{ accentColor: 'var(--accent-emphasis)', ...style }}
    />
  )

  if (label !== undefined && label !== null) {
    return (
      <label data-foundation="checkbox-label"
        className={`inline-flex items-center gap-2 text-[length:var(--type-control)] leading-[var(--line-height-control)] ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${wrapperClassName}`.trim()}
        style={{ color: 'var(--text-primary)' }}
      >
        {input}
        <span>{label}</span>
      </label>
    )
  }

  return input
})
