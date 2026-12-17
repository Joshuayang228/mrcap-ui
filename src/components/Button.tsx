import { forwardRef } from 'react'
import { ActionButton, type ActionButtonProps, type ActionButtonTone } from './ActionButton'

export type ButtonTone = ActionButtonTone
export type ButtonProps = ActionButtonProps

/**
 * 通用按钮（Button）：统一收口至 ActionButton 同一 2.0 实现，消除历史双轨样式漂移。
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  return <ActionButton {...props} ref={ref} />
})
