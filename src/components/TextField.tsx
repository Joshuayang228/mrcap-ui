import { forwardRef, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react'

export type TextFieldAppearance = 'outlined' | 'embedded'

export type TextFieldProps = (
  | InputHTMLAttributes<HTMLInputElement>
  | TextareaHTMLAttributes<HTMLTextAreaElement>
) & {
  multiline?: boolean
  /** 默认 outlined（开箱即带底色、圆角边框与标准高度）；仅嵌入复合容器时传 embedded */
  appearance?: TextFieldAppearance
  /** 单行输入框前置图标（如搜索图标） */
  leadingIcon?: ReactNode
  /** 单行输入框后置图标或轻控件 */
  trailingIcon?: ReactNode
  wrapperClassName?: string
}

/**
 * 统一文本输入框（TextField · 2.0 成品默认态）。
 *
 * 背景：1.0 时代为了兼容旧页面外层手写边框，默认透明无框导致每次使用都要手补 appearance 与 padding。
 * 设计意图：默认即为 2.0 `outlined` 独立框（min-h-8、--input-bg、--radius-input、柔和焦点环），与 SelectField / DateField 天然等高；
 *           仅在聊天输入卡等复合壳体内显式传 `appearance="embedded"` 去框。
 * 关键约束：hover / focus / disabled / aria-invalid 均不改变外部盒子几何尺寸。
 */
export const TextField = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextFieldProps>(
  function TextField(
    {
      multiline = false,
      appearance = 'outlined',
      leadingIcon,
      trailingIcon,
      wrapperClassName = '',
      className = '',
      style,
      ...props
    },
    ref,
  ) {
    const isOutlined = appearance === 'outlined'
    const sizeClasses = isOutlined
      ? multiline
        ? 'w-full min-h-[84px] px-3 py-2 leading-[var(--line-height-body)]'
        : `w-full min-h-8 ${leadingIcon ? 'pl-9' : 'pl-3'} ${trailingIcon ? 'pr-9' : 'pr-3'}`
      : 'bg-transparent'

    const classes = [
      'min-w-0 foundation-text-field outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-50',
      `foundation-text-field-${appearance}`,
      isOutlined && 'text-[length:var(--type-caption)]',
      sizeClasses,
      className,
    ]
      .filter(Boolean)
      .join(' ')

    const sharedStyle = { color: 'var(--text-primary)', ...style }

    if (multiline) {
      return (
        <textarea
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          ref={ref as Ref<HTMLTextAreaElement>}
          className={classes}
          style={sharedStyle}
        />
      )
    }

    const inputEl = (
      <input
        {...(props as InputHTMLAttributes<HTMLInputElement>)}
        ref={ref as Ref<HTMLInputElement>}
        className={classes}
        style={sharedStyle}
      />
    )

    if (leadingIcon || trailingIcon) {
      return (
        <div className={`relative flex w-full min-w-0 items-center ${wrapperClassName}`.trim()}>
          {leadingIcon ? (
            <span
              className="pointer-events-none absolute left-3 flex items-center"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            >
              {leadingIcon}
            </span>
          ) : null}
          {inputEl}
          {trailingIcon ? (
            <span
              className="absolute right-3 flex items-center"
              style={{ color: 'var(--text-muted)' }}
            >
              {trailingIcon}
            </span>
          ) : null}
        </div>
      )
    }

    return inputEl
  },
)
