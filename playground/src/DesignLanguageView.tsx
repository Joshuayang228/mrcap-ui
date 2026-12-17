import { useState, type CSSProperties } from 'react'
import {
  ActionButton,
  DESIGN_THEME_ASSETS,
  FONT_SCALE_ASSETS,
  Z_INDEX,
  type FontScaleId,
  type ThemeId,
} from 'mrcap-ui'

type DesignSubTab = 'themes' | 'colors' | 'radius' | 'motion'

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

export function DesignLanguageView({
  activeTheme,
  activeScale,
  onSelectTheme,
  onSelectScale,
}: {
  activeTheme: ThemeId
  activeScale: FontScaleId
  onSelectTheme: (id: ThemeId) => void
  onSelectScale: (id: FontScaleId) => void
}) {
  const [sub, setSub] = useState<DesignSubTab>('themes')
  const [motionPulse, setMotionPulse] = useState(false)

  return (
    <div className="space-y-6">
      <div data-playground-switcher role="tablist" aria-label="设计语言子视图">
        {(
          [
            ['themes', '主题与材质'],
            ['colors', '语义色彩'],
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
                onClick={() => onSelectTheme(t.id)}
                className="group cursor-pointer overflow-hidden rounded-[var(--radius-card)] border transition-all"
                style={style}
              >
                <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-[17px] leading-none tracking-tight">{t.labelZh}</h3>
                      <span
                        className="rounded-full border px-1.5 py-0.5 text-[9.5px]"
                        style={{ borderColor: colors.border, color: colors.muted }}
                      >
                        {t.isDark ? '深色' : '浅色'}
                      </span>
                      {selected ? (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[9.5px] font-medium"
                          style={{
                            background: `color-mix(in srgb, ${colors.accent} 18%, transparent)`,
                            color: colors.accent,
                          }}
                        >
                          当前生效
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 truncate text-[10.5px]" style={{ color: colors.muted }}>
                      {t.material} · {t.descriptionZh}
                    </p>
                  </div>
                  <code className="shrink-0 font-mono text-[10px] opacity-65">{t.id}</code>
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
                        className="truncate text-[9.5px]"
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
                      <div className="text-[11.5px] font-medium">安静、克制、耐看</div>
                      <div className="text-[10px] leading-relaxed" style={{ color: colors.muted }}>
                        通过浅深面阶梯与低饱和强调色建立秩序，长时间阅读不疲劳。
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3">
                      <span
                        className="rounded-full px-2 py-0.5 text-[9.5px]"
                        style={{
                          background: `color-mix(in srgb, ${colors.accent} 14%, transparent)`,
                          color: colors.accent,
                        }}
                      >
                        语义高亮
                      </span>
                      <span
                        className="rounded-[var(--radius-sm)] px-2.5 py-1 text-[9.5px] font-medium text-white"
                        style={{ background: colors.accent }}
                      >
                        应用此主题
                      </span>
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
                  <span className="text-[12.5px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </span>
                  <code className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {token}
                  </code>
                </div>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {usage}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'radius' && (
        <div className="space-y-5">
          <div className="playground-story-block p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                圆角阶梯
              </h3>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                从轻控件到大浮层逐级递增
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-5">
              {RADII.map((r) => (
                <div key={r.name} className="space-y-2 text-center">
                  <div
                    className="mx-auto flex h-16 w-full items-center justify-center border text-[11px] font-medium"
                    style={{
                      borderRadius: `var(${r.name})`,
                      borderColor: 'var(--border-color)',
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {r.px}
                  </div>
                  <div className="text-[12px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {r.label}
                  </div>
                  <div className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                    {r.usage}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="playground-story-block p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                8 级层级阶梯（Z_INDEX）
              </h3>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                禁止手写 z-[999] 与裸 z-30/40/50
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-4">
              {Object.entries(Z_INDEX).map(([key, cssVar], idx) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-[var(--radius-md)] border px-3 py-2"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
                >
                  <span className="text-[12px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {idx + 1}. {key}
                  </span>
                  <code className="font-mono text-[10px]" style={{ color: 'var(--accent-fg)' }}>
                    {cssVar.replace(/^var\(|\)$/g, '')}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {sub === 'motion' && (
        <div className="space-y-5">
          <div className="playground-story-block space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  动效节拍
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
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
                  <div className="flex items-baseline justify-between text-[11.5px]">
                    <span style={{ color: 'var(--text-primary)' }}>
                      {m.label} <span style={{ color: 'var(--text-muted)' }}>· {m.usage}</span>
                    </span>
                    <code className="font-mono text-[10.5px]" style={{ color: 'var(--accent-fg)' }}>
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
                <h3 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  全局字号缩放
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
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
