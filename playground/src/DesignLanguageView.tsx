import { useState, type CSSProperties } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  ActionButton,
  CONTENT_LAYOUT,
  DESIGN_THEME_ASSETS,
  FONT_SCALE_ASSETS,
  IconButton,
  LAYOUT_CLASSES,
  LAYOUT_DENSITIES,
  MEDIA_FRAME_PRESETS,
  Z_INDEX,
  layoutDensityStyle,
  readingContentStyle,
  getThemeTransitionOrigin,
  type FontScaleId,
  type LayoutDensityId,
  type ThemeId,
  type ThemeTransitionOrigin,
} from 'mrcap-ui'

import { ThemeContrast } from './ThemeContrast'

type DesignSubTab = 'contrast' | 'themes' | 'colors' | 'layout' | 'opacity' | 'radius' | 'motion'

const SEMANTIC_COLORS = [
  ['--bg-primary', '主底', '画布与页面背景'],
  ['--bg-secondary', '次底', '侧栏与辅助面'],
  ['--card-bg', '卡片底', '独立内容卡与浮层'],
  ['--input-bg', '输入底', '文本框与选择器'],
  ['--text-primary', '主文本', '标题与正文'],
  ['--text-secondary', '次文本', '说明与辅助内容'],
  ['--text-muted', '弱文本', '低频信息与占位'],
  ['--accent', '主强调', '链接、焦点与图标'],
  ['--accent-emphasis', '深强调', '实心主按钮'],
  ['--accent-subtle', '强调浅底', '选中态与轻提示'],
  ['--border-color', '边界色', '卡片与控件边线'],
  ['--success', '成功', '完成与可用'],
  ['--warning', '警告', '需要留意'],
  ['--danger', '危险', '失败与高风险'],
] as const

const RADII = [
  { name: '--radius-control', px: '10px', label: '控件', usage: '文字按钮 / 图标按钮' },
  { name: '--radius-input', px: '10px', label: '输入', usage: '输入框 / 下拉选择' },
  { name: '--radius-card', px: '16px', label: '卡片', usage: '内容卡 / 样张块' },
  { name: '--radius-overlay', px: '22px', label: '弹层', usage: '模态框 / 大浮层' },
  { name: '--radius-pill', px: '9999px', label: '胶囊', usage: '徽标 / 标签 / 开关' },
] as const

const MOTIONS = [
  { name: '--motion-fast', ms: '150ms', label: '微交互', usage: 'hover、按钮、开关、浮层入场' },
  { name: '--motion-normal', ms: '220ms', label: '内容变化', usage: '展开、进度条、筛选切换' },
  { name: '--motion-slow', ms: '280ms', label: '大范围变化', usage: '滚动条淡出、面板过渡' },
] as const

const Z_LAYERS = [
  { key: 'base', z: 1, label: '正文层', usage: '页面正文、普通卡片与列表' },
  { key: 'sticky', z: 20, label: '吸顶层', usage: '表头、手机顶栏 MobileTopBar、底栏 BottomTabBar' },
  { key: 'floating', z: 30, label: '悬浮层', usage: '右下角 FAB 按钮、回到顶部按钮' },
  { key: 'drawer', z: 40, label: '抽屉层', usage: '侧边 Drawer、移动端底部 BottomSheet' },
  { key: 'popover', z: 60, label: '浮层菜单', usage: 'DropdownMenu、ContextMenu、Popover、Tooltip' },
  { key: 'modal', z: 80, label: '模态弹窗', usage: 'ModalShell、ConfirmDialog、CommandPalette' },
  { key: 'overlaySelect', z: 90, label: '弹窗内下拉', usage: '弹窗内部弹出的 SelectField / Combobox，专门盖过 Modal' },
  { key: 'toast', z: 100, label: '全局通知', usage: 'ToastProvider，永远在最顶层不被任何弹窗遮挡' },
] as const

export function DesignLanguageView({
  activeTheme,
  activeScale,
  onSelectTheme,
  onSelectScale,
}: {
  activeTheme: ThemeId
  activeScale: FontScaleId
  onSelectTheme: (id: ThemeId, origin?: ThemeTransitionOrigin) => void
  onSelectScale: (id: FontScaleId) => void
}) {
  const [sub, setSub] = useState<DesignSubTab>('themes')
  const [motionPulse, setMotionPulse] = useState(false)
  const [activeZKey, setActiveZKey] = useState<(typeof Z_LAYERS)[number]['key']>('overlaySelect')
  const [alpha, setAlpha] = useState(40)
  const [densityId, setDensityId] = useState<LayoutDensityId>('standard')
  const [customGutter, setCustomGutter] = useState<number>(LAYOUT_DENSITIES.standard.gutter)
  const [customWidth, setCustomWidth] = useState<number>(CONTENT_LAYOUT.readingWidth)
  const [customSection, setCustomSection] = useState<number>(LAYOUT_DENSITIES.standard.section)
  const [customCard, setCustomCard] = useState<number>(LAYOUT_DENSITIES.standard.card)

  const applyDensityPreset = (id: LayoutDensityId) => {
    setDensityId(id)
    setCustomGutter(LAYOUT_DENSITIES[id].gutter)
    setCustomWidth(CONTENT_LAYOUT.readingWidth)
    setCustomSection(LAYOUT_DENSITIES[id].section)
    setCustomCard(LAYOUT_DENSITIES[id].card)
  }

  return (
    <div className="space-y-6">
      <div data-playground-switcher role="tablist" aria-label="设计语言子视图">
        {(
          [
            ['themes', '主题与材质'],
            ['colors', '语义色彩'],
            ['contrast', '文字对比度'],
            ['layout', '布局语言'],
            ['opacity', '透明度与蒙版'],
            ['radius', '圆角与层级'],
            ['motion', '动效与字号'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={sub === id}
            onClick={() => setSub(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === 'contrast' && <ThemeContrast />}

      {sub === 'themes' && (
        <div className="grid gap-5 md:grid-cols-2">
          {DESIGN_THEME_ASSETS.map((t) => {
            const selected = activeTheme === t.id
            const { colors } = t
            const style = {
              '--study-app': colors.app,
              '--study-panel': colors.panel,
              '--study-card': colors.card,
              '--study-text': colors.text,
              '--study-muted': colors.muted,
              '--study-accent': colors.accent,
              '--study-border': colors.border,
              borderColor: selected ? colors.accent : 'var(--border-subtle)',
              background: colors.app,
              color: colors.text,
              boxShadow: selected
                ? `0 0 0 2px color-mix(in srgb, ${colors.accent} 26%, transparent), 0 1rem 2.25rem color-mix(in srgb, ${colors.text} 8%, transparent)`
                : `0 0.75rem 2rem color-mix(in srgb, ${colors.text} 6%, transparent)`,
            } as CSSProperties

            return (
              <article
                key={t.id}
                onClick={selected ? undefined : (event) => onSelectTheme(t.id, getThemeTransitionOrigin(event))}
                className={`group overflow-hidden rounded-[var(--radius-card)] border transition-all ${selected ? '' : 'cursor-pointer'}`}
                style={style}
              >
                <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-[length:var(--type-title)] leading-none tracking-tight">{t.labelZh}</h3>
                      <span
                        className="rounded-full border px-1.5 py-0.5 text-[length:var(--type-meta)]"
                        style={{ borderColor: colors.border, color: colors.muted }}
                      >
                        {t.isDark ? '深色' : '浅色'}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-[length:var(--type-meta)]" style={{ color: colors.muted }}>
                      {t.material} · {t.descriptionZh}
                    </p>
                  </div>
                  <code className="shrink-0 font-mono text-[length:var(--type-meta)] opacity-65">{t.id}</code>
                </div>

                {/* 四色条 */}
                <div className="flex h-1.5" aria-hidden="true">
                  <span className="flex-1" style={{ background: colors.app }} />
                  <span className="flex-1" style={{ background: colors.panel }} />
                  <span className="flex-1" style={{ background: colors.card }} />
                  <span className="flex-1" style={{ background: colors.accent }} />
                </div>

                {/* 迷你界面实景对照 */}
                <div className="grid min-h-[10.5rem] grid-cols-[4.75rem_1fr]" style={{ background: colors.card }}>
                  <div
                    className="space-y-2.5 border-r px-3 py-3.5"
                    style={{ background: colors.panel, borderColor: colors.border }}
                  >
                    <div className="h-1.5 w-7 rounded-full" style={{ background: colors.accent }} />
                    {['工作台', '组件', '设置'].map((nav, idx) => (
                      <div
                        key={nav}
                        className="truncate text-[length:var(--type-meta)]"
                        style={{
                          color: idx === 0 ? colors.text : colors.muted,
                          fontWeight: idx === 0 ? 600 : 400,
                        }}
                      >
                        {nav}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col justify-between p-3.5">
                    <div className="space-y-1.5">
                      <div className="text-[length:var(--type-caption)] font-medium">安静、克制、耐看</div>
                      <div className="text-[length:var(--type-meta)] leading-relaxed" style={{ color: colors.muted }}>
                        通过浅深面阶梯与低饱和强调色建立秩序。
                      </div>
                    </div>
                    <div className="flex items-center justify-end pt-3">
                      {selected ? (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[length:var(--type-meta)] font-medium"
                          style={{
                            background: `color-mix(in srgb, ${colors.accent} 16%, transparent)`,
                            color: colors.accentFg,
                          }}
                        >
                          当前生效
                        </span>
                      ) : (
                        <span
                          className="rounded-[var(--radius-sm)] px-2.5 py-1 text-[length:var(--type-meta)] font-medium text-white"
                          style={{ background: colors.accent }}
                        >
                          切换至此主题
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {sub === 'colors' && (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {SEMANTIC_COLORS.map(([token, label, usage]) => (
            <div key={token} className="playground-token-card overflow-hidden">
              <div
                className="h-14 border-b"
                style={{ background: `var(${token})`, borderColor: 'var(--border-subtle)' }}
              />
              <div className="space-y-0.5 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[length:var(--type-control)] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </span>
                  <code className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                    {token}
                  </code>
                </div>
                <p className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-secondary)' }}>
                  {usage}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'layout' && (
        <div
          className="space-y-5"
          style={
            {
              ...layoutDensityStyle(densityId),
              '--layout-gutter-small': `${customGutter}px`,
              '--layout-gutter-large': `${customGutter}px`,
              '--layout-block': `${customGutter}px`,
              '--layout-section': `${customSection}px`,
              '--layout-card-small': `${customCard}px`,
              '--layout-card-large': `${customCard}px`,
            } as CSSProperties
          }
        >
          <div className="playground-story-block space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div data-playground-switcher role="tablist" aria-label="布局密度预设">
                {(Object.entries(LAYOUT_DENSITIES) as [LayoutDensityId, (typeof LAYOUT_DENSITIES)[LayoutDensityId]][]).map(
                  ([id, preset]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={densityId === id}
                      onClick={() => applyDensityPreset(id)}
                    >
                      {preset.label}
                    </button>
                  ),
                )}
              </div>
              <IconButton label="重置布局参数" onClick={() => applyDensityPreset('standard')}>
                <RotateCcw size={14} />
              </IconButton>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  ['页面边距', customGutter, 0, 48, setCustomGutter],
                  ['内容宽度', customWidth, 320, 960, setCustomWidth],
                  ['区块间距', customSection, 4, 48, setCustomSection],
                  ['卡片内边距', customCard, 8, 40, setCustomCard],
                ] as const
              ).map(([label, val, min, max, setter]) => (
                <label key={label} className="space-y-1.5 text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                  <div className="flex items-center justify-between">
                    <span>{label}</span>
                    <code className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--accent-fg)' }}>
                      {val}px
                    </code>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={val}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="w-full accent-[var(--accent-emphasis)]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="playground-story-block overflow-hidden">
            <div className={`${LAYOUT_CLASSES.gutter} ${LAYOUT_CLASSES.block}`}>
              <div className={LAYOUT_CLASSES.section} style={{ ...readingContentStyle(), maxWidth: customWidth }}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <article
                    className={`rounded-[var(--radius-md)] border ${LAYOUT_CLASSES.card}`}
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
                  >
                    <h4 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      短正文节奏
                    </h4>
                    <p className="mt-1.5 text-[length:var(--type-control)] leading-6" style={{ color: 'var(--text-secondary)' }}>
                      同一组内容共享对齐线与间距；留白优先于额外边框。
                    </p>
                  </article>
                  <article
                    className={`rounded-[var(--radius-md)] border ${LAYOUT_CLASSES.card}`}
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
                  >
                    <h4 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      长正文与阅读限宽
                    </h4>
                    <p className="mt-1.5 text-[length:var(--type-control)] leading-6" style={{ color: 'var(--text-secondary)' }}>
                      阅读型内容默认控制在 672px 左右，避免超宽屏幕下一行文字过长导致视线折返疲劳。
                    </p>
                  </article>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      ['card', '画廊卡片 4/3'],
                      ['portrait', '竖卡 3/4'],
                      ['overview', '宽幅总览 16/9'],
                    ] as const
                  ).map(([preset, title]) => (
                    <div
                      key={preset}
                      className="rounded-[var(--radius-md)] border p-3"
                      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
                    >
                      <div
                        className="mb-2 flex w-full items-center justify-center rounded-[var(--radius-sm)] text-[length:var(--type-meta)]"
                        style={{
                          aspectRatio: MEDIA_FRAME_PRESETS[preset].aspectRatio,
                          maxHeight: 110,
                          background: 'linear-gradient(135deg, var(--accent-subtle), var(--bg-secondary))',
                          color: 'var(--accent-fg)',
                        }}
                      >
                        {MEDIA_FRAME_PRESETS[preset].aspectRatio}
                      </div>
                      <div className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                        {title}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {sub === 'opacity' && (
        <div className="playground-story-block space-y-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                表面透明度与毛玻璃标尺
              </h3>
              <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
                普通内容保持实面（85%–100%）；透明与毛玻璃只用于浮层和背景分离
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {[15, 40, 80, 96].map((preset) => (
                <ActionButton
                  key={preset}
                  size="sm"
                  variant={alpha === preset ? 'solid' : 'default'}
                  tone={alpha === preset ? 'accent' : 'neutral'}
                  onClick={() => setAlpha(preset)}
                >
                  {preset}%
                </ActionButton>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-4 text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
            <span className="shrink-0">实时调节</span>
            <input
              aria-label="表面透明度"
              type="range"
              min={0}
              max={100}
              step={5}
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              className="min-w-0 flex-1 accent-[var(--accent-emphasis)]"
            />
            <output className="w-12 text-right font-mono text-[length:var(--type-caption)] tabular-nums" style={{ color: 'var(--accent-fg)' }}>
              {alpha}%
            </output>
          </label>

          <div
            className="relative h-64 overflow-hidden rounded-[var(--radius-card)] border"
            style={{
              borderColor: 'var(--border-subtle)',
              background:
                'radial-gradient(circle at 22% 28%, color-mix(in srgb, var(--accent) 48%, transparent), transparent 46%), radial-gradient(circle at 78% 72%, color-mix(in srgb, var(--success) 42%, transparent), transparent 48%), linear-gradient(135deg, var(--bg-secondary), var(--bg-primary))',
            }}
          >
            <div
              className="absolute inset-6 flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius-card)] border backdrop-blur-md transition-colors"
              style={{
                borderColor: 'var(--border-color)',
                background: `color-mix(in srgb, var(--card-bg) ${alpha}%, transparent)`,
              }}
            >
              <span className="font-display text-[length:var(--type-title)]" style={{ color: 'var(--text-primary)' }}>
                浮层材质对照 · {alpha}%
              </span>
              <span className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                {alpha <= 20
                  ? '极轻悬浮层：适合画布微光，不适合直接放长正文'
                  : alpha <= 65
                    ? '半透浮层：适合工具悬浮胶囊，需配合 backdrop-blur 保证可读'
                    : '近实面 / 实面：适合卡片、弹窗与阅读区域'}
              </span>
            </div>
          </div>
        </div>
      )}

      {sub === 'radius' && (
        <div className="space-y-5">
          <div className="playground-story-block p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                圆角阶梯
              </h3>
              <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                从轻控件到大浮层逐级递增
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-5">
              {RADII.map((r) => (
                <div key={r.name} className="space-y-2 text-center">
                  <div
                    className="mx-auto flex h-16 w-full items-center justify-center border text-[length:var(--type-meta)] font-medium"
                    style={{
                      borderRadius: `var(${r.name})`,
                      borderColor: 'var(--border-color)',
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {r.px}
                  </div>
                  <div className="text-[length:var(--type-caption)] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {r.label}
                  </div>
                  <div className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                    {r.usage}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="playground-story-block p-5">
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                8 级层级阶梯（Z_INDEX）
              </h3>
              <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                从顶到底叠加顺序 · 点击任意层查看遮挡关系
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-[1.25fr_1fr] md:items-center">
              {/* 真实阶梯叠层视图（从顶层 100 叠到底层 1） */}
              <div className="space-y-1.5">
                {[...Z_LAYERS].reverse().map((layer, revIdx) => {
                  const active = layer.key === activeZKey
                  const depth = Z_LAYERS.length - 1 - revIdx
                  return (
                    <button
                      key={layer.key}
                      type="button"
                      onClick={() => setActiveZKey(layer.key)}
                      onMouseEnter={() => setActiveZKey(layer.key)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3.5 py-2 text-left transition-all"
                      style={{
                        marginLeft: `${depth * 10}px`,
                        width: `calc(100% - ${depth * 10}px)`,
                        borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                        background: active ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                        boxShadow: active
                          ? '0 4px 14px color-mix(in srgb, var(--accent) 16%, transparent)'
                          : `0 ${Math.max(1, Math.floor(depth / 2))}px ${depth + 2}px color-mix(in srgb, var(--text-primary) 4%, transparent)`,
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[length:var(--type-meta)] font-semibold"
                          style={{
                            background: active ? 'var(--accent-emphasis)' : 'var(--bg-secondary)',
                            color: active ? 'var(--bg-primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {depth + 1}
                        </span>
                        <span
                          className="truncate text-[length:var(--type-caption)] font-medium"
                          style={{ color: active ? 'var(--accent-fg)' : 'var(--text-primary)' }}
                        >
                          {layer.label}
                        </span>
                      </span>
                      <code className="shrink-0 font-mono text-[length:var(--type-meta)]" style={{ color: active ? 'var(--accent-fg)' : 'var(--text-muted)' }}>
                        z: {layer.z}
                      </code>
                    </button>
                  )
                })}
              </div>

              {/* 右侧当前选中层的真实用途与遮挡关系 */}
              {(() => {
                const currentIdx = Z_LAYERS.findIndex((l) => l.key === activeZKey)
                const current = Z_LAYERS[currentIdx] ?? Z_LAYERS[0]
                const below = currentIdx > 0 ? Z_LAYERS[currentIdx - 1] : null
                const above = currentIdx < Z_LAYERS.length - 1 ? Z_LAYERS[currentIdx + 1] : null
                return (
                  <div
                    className="space-y-3 rounded-[var(--radius-card)] border p-4"
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[length:var(--type-body)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                        第 {currentIdx + 1} 层 · {current.label}
                      </span>
                      <code className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--accent-fg)' }}>
                        {Z_INDEX[current.key].replace(/^var\(|\)$/g, '')} ({current.z})
                      </code>
                    </div>
                    <p className="text-[length:var(--type-caption)] leading-6" style={{ color: 'var(--text-secondary)' }}>
                      {current.usage}
                    </p>
                    <div className="space-y-1 border-t pt-2.5 text-[length:var(--type-meta)]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                      <div>盖住下层：{below ? `${below.label} (${below.z})` : '最底层'}</div>
                      <div>让位上层：{above ? `${above.label} (${above.z})` : '最顶层，永不被遮挡'}</div>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      )}

      {sub === 'motion' && (
        <div className="space-y-5">
          <div className="playground-story-block space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  动效节拍
                </h3>
                <p className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                  点击右侧按钮直观感受三档过渡时长
                </p>
              </div>
              <ActionButton variant="default" tone="accent" onClick={() => setMotionPulse((v) => !v)}>
                触发过渡预览
              </ActionButton>
            </div>
            <div className="space-y-3">
              {MOTIONS.map((m) => (
                <div key={m.name} className="space-y-1">
                  <div className="flex items-baseline justify-between text-[length:var(--type-caption)]">
                    <span style={{ color: 'var(--text-primary)' }}>
                      {m.label} <span style={{ color: 'var(--text-muted)' }}>· {m.usage}</span>
                    </span>
                    <code className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--accent-fg)' }}>
                      {m.name} ({m.ms})
                    </code>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full" style={{ background: 'var(--bg-secondary)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: motionPulse ? '86%' : '22%',
                        background: 'var(--accent)',
                        transition: `width var(${m.name}) var(--motion-ease)`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="playground-story-block space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  全局字号缩放
                </h3>
                <p className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                  以 html 根字号为基准，所有 --type-* 角色等比缩放
                </p>
              </div>
              <div data-playground-switcher role="tablist" aria-label="字号缩放选择">
                {FONT_SCALE_ASSETS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={activeScale === s.id}
                    onClick={() => onSelectScale(s.id)}
                  >
                    {s.labelZh}（{s.descriptionZh}）
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 rounded-[var(--radius-md)] border p-4" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}>
              <div className="text-[length:var(--type-title)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                标题角色 · 瓷青与曜石之间的静谧秩序
              </div>
              <div className="text-[length:var(--type-body)] leading-[var(--line-height-body)]" style={{ color: 'var(--text-secondary)' }}>
                正文角色 · 这套文字比例经过长期桌面与移动端阅读打磨，在不堆砌装饰的前提下保持清晰的视觉层级。
              </div>
              <div className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
                辅助说明角色 · 12/15 rem · 用于表单提示、卡片副标题与次级状态
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
