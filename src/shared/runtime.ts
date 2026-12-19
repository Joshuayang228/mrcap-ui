import { DESIGN_THEME_REGISTRY, normalizeThemeId, type FontScaleId, type ThemeId } from './design-asset-registry'

const THEME_STORAGE_KEY = 'theme'
const FONT_SCALE_STORAGE_KEY = 'fontScale'
const THEME_REVEAL_FEATHER = 200
let themeTransitionSeq = 0

export interface ThemeTransitionOrigin {
  x: number
  y: number
}

export interface TransitionMrcapThemeOptions {
  origin?: ThemeTransitionOrigin
  persist?: boolean
  storageKey?: string
  /** 在 View Transition 回调内部同步触发 React 状态更新（例如 `flushSync(() => setTheme(next))`）。 */
  onApply?: (theme: ThemeId) => void
}

/**
 * 在根节点应用语义主题并可选持久化到 localStorage。
 *
 * 背景：Vite 消费项目在不复制 `public/startup.js` 时仍需要统一、安全的主题切换与初始化入口。
 * 设计意图：与 `startup.js` 共享同一 `data-theme` / `data-font-scale` 与 `localStorage` 键名契约。
 * 关键约束：SSR 或无 DOM 环境下静默空操作，未知主题值统一回退到 `porcelain-blue`。
 */
export function applyMrcapTheme(
  themeId: string | null | undefined,
  options: { persist?: boolean; storageKey?: string } = {},
): ThemeId {
  const normalized = normalizeThemeId(themeId)
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = normalized
  }
  if (options.persist !== false) {
    try {
      localStorage.setItem(options.storageKey ?? THEME_STORAGE_KEY, normalized)
    } catch {
      // 无痕模式或受限环境忽略写入失败
    }
  }
  return normalized
}

/** 从指针点击事件或触发元素计算主题扩散原点（键盘触发回退到元素中心）。 */
export function getThemeTransitionOrigin(
  source?: { clientX?: number; clientY?: number; currentTarget?: Element | null } | Element | null,
): ThemeTransitionOrigin | undefined {
  if (!source) return undefined
  if ('clientX' in source || 'clientY' in source) {
    const cx = source.clientX ?? 0
    const cy = source.clientY ?? 0
    if (cx > 0 || cy > 0) return { x: cx, y: cy }
    const el = source.currentTarget
    if (el && typeof el.getBoundingClientRect === 'function') {
      const rect = el.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return undefined
  }
  if ('getBoundingClientRect' in source && typeof source.getBoundingClientRect === 'function') {
    const rect = source.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }
  return undefined
}

function ensureThemeRevealAura(): void {
  if (typeof document === 'undefined' || !document.body) return
  if (document.querySelector('.theme-reveal-aura')) return
  const aura = document.createElement('div')
  aura.className = 'theme-reveal-aura'
  aura.setAttribute('aria-hidden', 'true')
  document.body.appendChild(aura)
}

/**
 * 带宣纸墨韵羽化扩散 + 边缘主题色柔光动效的主题切换（源自 OpenMigo）。
 *
 * 关键约束：尊重 `prefers-reduced-motion: reduce`，不支持 View Transitions API 时自动无痛瞬切；
 *          连续快速切换时通过递增序号防旧回调误清临时属性。
 */
export function transitionMrcapTheme(
  themeId: string | null | undefined,
  options: TransitionMrcapThemeOptions = {},
): ThemeId {
  const normalized = normalizeThemeId(themeId)
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return applyMrcapTheme(normalized, options)
  }

  const current = document.documentElement.dataset.theme
  if (current === normalized) {
    options.onApply?.(normalized)
    return normalized
  }

  const apply = () => {
    applyMrcapTheme(normalized, options)
    options.onApply?.(normalized)
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const startTransition = (document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> }
  }).startViewTransition?.bind(document)

  if (reducedMotion || !startTransition) {
    apply()
    return normalized
  }

  ensureThemeRevealAura()
  const seq = ++themeTransitionSeq
  const x = options.origin?.x ?? window.innerWidth / 2
  const y = options.origin?.y ?? window.innerHeight / 2
  const maxDist = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )
  const endRadius = Math.ceil(maxDist + THEME_REVEAL_FEATHER)
  const rootStyle = document.documentElement.style
  rootStyle.setProperty('--theme-reveal-x', `${x}px`)
  rootStyle.setProperty('--theme-reveal-y', `${y}px`)
  rootStyle.setProperty('--theme-reveal-end', `${endRadius}px`)
  rootStyle.setProperty('--theme-reveal-feather', `${THEME_REVEAL_FEATHER}px`)
  rootStyle.setProperty('--theme-reveal-accent', DESIGN_THEME_REGISTRY[normalized].colors.accent)
  document.documentElement.setAttribute('data-theme-transitioning', 'true')

  const transition = startTransition(apply)
  transition.finished
    .finally(() => {
      if (seq !== themeTransitionSeq) return
      document.documentElement.removeAttribute('data-theme-transitioning')
      rootStyle.removeProperty('--theme-reveal-x')
      rootStyle.removeProperty('--theme-reveal-y')
      rootStyle.removeProperty('--theme-reveal-end')
      rootStyle.removeProperty('--theme-reveal-feather')
      rootStyle.removeProperty('--theme-reveal-accent')
    })
    .catch(() => {})

  return normalized
}

export function applyMrcapFontScale(
  scale: string | null | undefined,
  options: { persist?: boolean; storageKey?: string } = {},
): FontScaleId {
  const normalized: FontScaleId = scale === 'sm' || scale === 'lg' ? scale : 'md'
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.fontScale = normalized
  }
  if (options.persist !== false) {
    try {
      localStorage.setItem(options.storageKey ?? FONT_SCALE_STORAGE_KEY, normalized)
    } catch {
      // 忽略受限存储环境错误
    }
  }
  return normalized
}

/** 从 localStorage 恢复主题与字号并安装隐形滚动条显隐控制；返回卸载函数。 */
export function installScrollbarAutoHide(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return () => {}

  const scrollTimers = new WeakMap<Element, { idle?: number; cleanup?: number }>()

  const markScrollbarActive = (target: Element) => {
    const prev = scrollTimers.get(target)
    if (prev?.idle !== undefined) window.clearTimeout(prev.idle)
    if (prev?.cleanup !== undefined) window.clearTimeout(prev.cleanup)

    if (target.getAttribute('data-scrolling') !== 'true') {
      target.setAttribute('data-scrolling', 'true')
    }
    const timers: { idle?: number; cleanup?: number } = {}
    timers.idle = window.setTimeout(() => {
      target.setAttribute('data-scrolling', 'idle')
      timers.cleanup = window.setTimeout(() => {
        if (target.getAttribute('data-scrolling') === 'idle') {
          target.removeAttribute('data-scrolling')
        }
        scrollTimers.delete(target)
      }, 340)
    }, 750)
    scrollTimers.set(target, timers)
  }

  const onScroll = (event: Event) => {
    if (event.target instanceof Element) markScrollbarActive(event.target)
  }

  let pointerTick = 0
  const onPointerMove = (event: PointerEvent) => {
    const now = Date.now()
    if (now - pointerTick < 80) return
    pointerTick = now
    let node: Element | null = event.target instanceof Element ? event.target : null
    while (node && node !== document.documentElement) {
      if (node.scrollHeight > node.clientHeight + 2) {
        const rect = node.getBoundingClientRect()
        if (rect.right - event.clientX <= 16 && rect.right - event.clientX >= -2) {
          markScrollbarActive(node)
          break
        }
      }
      node = node.parentElement
    }
  }

  document.addEventListener('scroll', onScroll, true)
  document.addEventListener('pointermove', onPointerMove, { passive: true })

  return () => {
    document.removeEventListener('scroll', onScroll, true)
    document.removeEventListener('pointermove', onPointerMove)
  }
}

export function initMrcapRuntime(options: { themeKey?: string; fontScaleKey?: string } = {}): () => void {
  if (typeof document !== 'undefined') {
    try {
      applyMrcapTheme(localStorage.getItem(options.themeKey ?? THEME_STORAGE_KEY), { persist: false })
      applyMrcapFontScale(localStorage.getItem(options.fontScaleKey ?? FONT_SCALE_STORAGE_KEY), { persist: false })
    } catch {
      applyMrcapTheme('porcelain-blue', { persist: false })
      applyMrcapFontScale('md', { persist: false })
    }
  }
  return installScrollbarAutoHide()
}
