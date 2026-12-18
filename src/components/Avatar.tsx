import { useState } from 'react'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarStatus = 'online' | 'busy' | 'offline'

export interface AvatarProps {
  src?: string | null
  name: string
  size?: AvatarSize
  status?: AvatarStatus
  className?: string
}

const SIZE_STYLES: Record<AvatarSize, { box: number; text: string; dot: number }> = {
  xs: { box: 24, text: 'text-[length:var(--type-meta)]', dot: 6 },
  sm: { box: 32, text: 'text-[length:var(--type-caption)]', dot: 8 },
  md: { box: 38, text: 'text-[length:var(--type-control)]', dot: 9 },
  lg: { box: 48, text: 'text-[length:calc(var(--type-title)*16/15)]', dot: 10 },
  xl: { box: 64, text: 'text-[length:calc(var(--type-title)*20/15)]', dot: 12 },
}

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: 'var(--success)',
  busy: 'var(--warning)',
  offline: 'var(--text-muted)',
}

/**
 * 统一头像组件（Avatar · 2.0）。
 * 图片加载失败或未传 `src` 时自动回退为语义强调浅底首字头像，可选在线状态点。
 */
export function Avatar({ src, name, size = 'md', status, className = '' }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const sz = SIZE_STYLES[size]
  const initial = Array.from(name.trim())[0]?.toUpperCase() || '?'

  return (
    <span
      data-foundation="avatar"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border font-medium select-none ${sz.text} ${className}`.trim()}
      style={{
        width: sz.box,
        height: sz.box,
        borderColor: 'var(--border-subtle)',
        background: 'var(--accent-subtle)',
        color: 'var(--accent-fg)',
      }}
      aria-label={name}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          onError={() => setFailed(true)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
      {status ? (
        <span
          aria-hidden="true"
          className="absolute right-0 bottom-0 rounded-full border-2"
          style={{
            width: sz.dot,
            height: sz.dot,
            background: STATUS_COLOR[status],
            borderColor: 'var(--card-bg)',
          }}
        />
      ) : null}
    </span>
  )
}
