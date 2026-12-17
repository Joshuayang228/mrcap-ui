import type { CSSProperties } from 'react'

export type SkeletonVariant = 'text' | 'block' | 'circle'

export interface SkeletonProps {
  variant?: SkeletonVariant
  width?: number | string
  height?: number | string
  lines?: number
  className?: string
  style?: CSSProperties
}

/**
 * 统一骨架屏占位组件（Skeleton）。
 * 使用语义次级底色混合，适配全部 4 套深浅主题，无外部动画依赖。
 */
export function Skeleton({
  variant = 'block',
  width,
  height,
  lines = 1,
  className = '',
  style,
}: SkeletonProps) {
  const baseStyle: CSSProperties = {
    background: 'color-mix(in srgb, var(--text-muted) 14%, var(--bg-secondary))',
  }

  if (variant === 'text' && lines > 1) {
    return (
      <div className={`space-y-2 ${className}`.trim()} aria-hidden="true" data-foundation="skeleton">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className="h-3.5 animate-pulse rounded-[var(--radius-sm)] motion-reduce:animate-none"
            style={{
              ...baseStyle,
              width: idx === lines - 1 ? '68%' : width ?? '100%',
              height,
              ...style,
            }}
          />
        ))}
      </div>
    )
  }

  const variantClass =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'text'
        ? 'h-3.5 rounded-[var(--radius-sm)]'
        : 'rounded-[var(--radius-md)]'

  return (
    <div
      aria-hidden="true"
      data-foundation="skeleton"
      className={`animate-pulse motion-reduce:animate-none ${variantClass} ${className}`.trim()}
      style={{
        ...baseStyle,
        width: width ?? (variant === 'circle' ? 36 : '100%'),
        height: height ?? (variant === 'circle' ? 36 : variant === 'text' ? 14 : 64),
        ...style,
      }}
    />
  )
}
