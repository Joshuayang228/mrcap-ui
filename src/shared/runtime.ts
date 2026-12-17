import { normalizeThemeId, type FontScaleId, type ThemeId } from './design-asset-registry'

const THEME_STORAGE_KEY = 'theme'
const FONT_SCALE_STORAGE_KEY = 'fontScale'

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
  if (options.persist !== false && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(options.storageKey ?? THEME_STORAGE_KEY, normalized)
    } catch {
      // 无痕模式或受限环境忽略写入失败
    }
  }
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
  if (options.persist !== false && typeof localStorage !== 'undefined') {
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
  if (typeof localStorage !== 'undefined') {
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
