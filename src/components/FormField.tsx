import { useId, type ReactNode } from 'react'

export interface FormFieldProps {
  label: ReactNode
  htmlFor?: string
  required?: boolean
  hint?: ReactNode
  error?: ReactNode
  actions?: ReactNode
  children: ReactNode | ((ids: { controlId: string; hintId?: string; errorId?: string; describedBy?: string }) => ReactNode)
  className?: string
}

/**
 * 统一表单字段包装器（FormField）。
 *
 * 背景：表单里重复手写 label、必填标记、辅助说明与错误提示容易导致字号、间距与 aria 关联不一致。
 * 设计意图：支持直接传入子元素或 render-prop 获取稳定 `controlId` / `describedBy`，零业务耦合。
 * 关键约束：错误态仅用 `--danger` 与 `role="alert"` 表达，不破坏字段垂直节奏。
 */
export function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  actions,
  children,
  className = '',
}: FormFieldProps) {
  const autoId = useId()
  const controlId = htmlFor ?? `field-${autoId}`
  const hintId = hint ? `${controlId}-hint` : undefined
  const errorId = error ? `${controlId}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className={`min-w-0 space-y-1.5 ${className}`.trim()} data-foundation="form-field">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={controlId}
          className="inline-flex items-center gap-1 text-[length:var(--type-control)] font-medium leading-[var(--line-height-control)]"
          style={{ color: 'var(--text-primary)' }}
        >
          <span>{label}</span>
          {required ? (
            <span style={{ color: 'var(--danger)' }} aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      <div className="min-w-0">
        {typeof children === 'function'
          ? children({ controlId, hintId, errorId, describedBy })
          : children}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-[length:var(--type-caption)] leading-[var(--line-height-caption)]"
          style={{ color: 'var(--danger)' }}
        >
          {error}
        </p>
      ) : null}
      {hint && !error ? (
        <p
          id={hintId}
          className="text-[length:var(--type-caption)] leading-[var(--line-height-caption)]"
          style={{ color: 'var(--text-muted)' }}
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}
