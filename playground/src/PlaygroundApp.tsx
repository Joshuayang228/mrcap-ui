import { useState, type ReactNode } from 'react'
import {
  Bell,
  Blocks,
  BookOpen,
  Check,
  Folder,
  Palette,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  ActionButton,
  Badge,
  Button,
  CheckboxField,
  ConfirmPanel,
  DateField,
  DESIGN_THEME_ASSETS,
  DetailHeader,
  Disclosure,
  Divider,
  EmptyState,
  ErrorState,
  FONT_SCALE_ASSETS,
  FormField,
  FOUNDATION_GROUPS,
  getComponentsByGroup,
  IconButton,
  InlineNotice,
  MetricStrip,
  ModalShell,
  MRCAP_UI_COMPONENTS,
  PageHeader,
  Progress,
  ScrollArea,
  SegmentedControl,
  SelectField,
  Skeleton,
  Spinner,
  SurfaceCard,
  Switch,
  TabStrip,
  Tag,
  TextField,
  TimeSelect,
  ToastPreview,
  Tooltip,
  useToast,
  WorkspaceSubtoolbar,
  applyMrcapFontScale,
  applyMrcapTheme,
  type FontScaleId,
  type FoundationGroupId,
  type ThemeId,
} from 'mrcap-ui'
import { DesignLanguageView } from './DesignLanguageView'
import { DesignPromptsView } from './DesignPromptsView'

type PrimaryTab = 'design-language' | 'components' | 'prompts'

function StoryBlock({
  titleZh,
  titleEn,
  description,
  exportName,
  children,
}: {
  titleZh: string
  titleEn: string
  description: string
  exportName: string
  children: ReactNode
}) {
  return (
    <section className="playground-story-block p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[13.5px] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {titleZh}
            </h3>
            <span className="font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
              {titleEn}
            </span>
          </div>
          <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </p>
        </div>
        <code className="shrink-0 font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
          {`import { ${exportName} } from 'mrcap-ui'`}
        </code>
      </div>
      <div>{children}</div>
    </section>
  )
}

export function PlaygroundApp() {
  const { toast } = useToast()
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('design-language')
  const [theme, setTheme] = useState<ThemeId>('porcelain-blue')
  const [fontScale, setFontScale] = useState<FontScaleId>('md')
  const [group, setGroup] = useState<FoundationGroupId>('buttons')

  const [textVal, setTextVal] = useState('')
  const [checked, setChecked] = useState(true)
  const [sw, setSw] = useState(true)
  const [selVal, setSelVal] = useState('porcelain-blue')
  const [dateVal, setDateVal] = useState('2026-12-18')
  const [timeVal, setTimeVal] = useState('09:00')
  const [tabVal, setTabVal] = useState('overview')
  const [segVal, setSegVal] = useState('standard')
  const [modalOpen, setModalOpen] = useState(false)
  const [tags, setTags] = useState(['React 19', 'Tailwind v4', 'OpenMigo'])

  const handleThemeChange = (next: ThemeId) => {
    setTheme(next)
    applyMrcapTheme(next)
  }

  const handleScaleChange = (next: FontScaleId) => {
    setFontScale(next)
    applyMrcapFontScale(next)
  }

  const activeGroup = FOUNDATION_GROUPS.find((g) => g.id === group) ?? FOUNDATION_GROUPS[0]
  const activeGroupCount = getComponentsByGroup(group).length

  return (
    <div className="flex h-dvh min-h-0 w-full flex-col md:flex-row">
      {/* 左侧轻盈一级导航（对齐 OpenMigo 2.0 PlaygroundShell） */}
      <aside
        className="playground-nav scrollbar-hover flex w-full shrink-0 flex-col justify-between border-b px-3 py-4 md:w-[220px] md:border-r md:border-b-0"
        style={{ borderColor: 'var(--border-subtle)' }}
        aria-label="mrcap-ui 展厅一级导航"
      >
        <div>
          <div className="mb-5 flex items-center justify-between px-2.5">
            <span className="font-display text-[15px] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              mrcap-ui
            </span>
            <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
              v0.2.1
            </span>
          </div>

          <section className="mb-5" aria-label="设计系统">
            <div className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>
              设计系统
            </div>
            <div className="space-y-0.5">
              {(
                [
                  ['design-language', '设计语言', Palette],
                  ['components', '基础组件', Blocks],
                  ['prompts', '设计规范', BookOpen],
                ] as const
              ).map(([id, label, Icon]) => {
                const active = primaryTab === id
                return (
                  <ActionButton
                    key={id}
                    variant="plain"
                    onClick={() => setPrimaryTab(id)}
                    className={`flex w-full justify-start gap-2.5 rounded-lg border-0 px-2.5 py-2 text-left text-[13px] transition hover:bg-[var(--hover-overlay)] ${active ? 'font-medium' : 'font-normal'}`}
                    style={
                      active
                        ? { color: 'var(--text-primary)', background: 'var(--accent-subtle)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    <Icon
                      size={15}
                      strokeWidth={1.7}
                      style={{ color: active ? 'var(--accent-fg)' : 'var(--text-muted)' }}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </ActionButton>
                )
              })}
            </div>
          </section>
        </div>

        {/* 底部极简主题色点与字号速切，不抢占导航视觉重心 */}
        <div className="space-y-2.5 border-t px-2 pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
              主题
            </span>
            <div className="flex items-center gap-1.5">
              {DESIGN_THEME_ASSETS.map((t) => {
                const active = theme === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={`${t.labelZh}（${t.isDark ? '深色' : '浅色'}）`}
                    aria-label={`切换到${t.labelZh}主题`}
                    onClick={() => handleThemeChange(t.id)}
                    className="h-4 w-4 cursor-pointer rounded-full border transition-transform hover:scale-110"
                    style={{
                      background: t.representativeColor,
                      borderColor: active ? 'var(--text-primary)' : 'transparent',
                      boxShadow: active ? '0 0 0 2px var(--accent-subtle)' : undefined,
                    }}
                  />
                )
              })}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
              字号
            </span>
            <div className="flex items-center gap-1">
              {FONT_SCALE_ASSETS.map((s) => {
                const active = fontScale === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleScaleChange(s.id)}
                    className="cursor-pointer rounded px-1.5 py-0.5 text-[10.5px] transition"
                    style={{
                      background: active ? 'var(--accent-subtle)' : 'transparent',
                      color: active ? 'var(--accent-fg)' : 'var(--text-muted)',
                      fontWeight: active ? 500 : 400,
                    }}
                  >
                    {s.labelZh}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* 右侧主画布（带 OpenMigo 2.0 径向柔光与稳定阅读宽度） */}
      <main className="playground-main scrollbar-stable min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6 sm:px-10 sm:py-8">
        <div className="mx-auto w-full max-w-6xl">
          {/* 统一 2.0 页头 */}
          <header className="playground-page-header mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b pb-4">
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="shrink-0 text-[1.05rem] font-semibold tracking-[-0.015em]" style={{ color: 'var(--text-primary)' }}>
                {primaryTab === 'design-language' ? '设计语言' : primaryTab === 'components' ? '基础组件' : '设计规范与提示词'}
              </h1>
              <p className="min-w-0 truncate text-[11.5px] leading-5" style={{ color: 'var(--text-muted)' }}>
                {primaryTab === 'design-language'
                  ? '4 套正式语义主题、色彩、布局、透明度、圆角与动效'
                  : primaryTab === 'components'
                    ? `${activeGroup.labelZh}（${activeGroupCount} 项）· ${activeGroup.descriptionZh}`
                    : '直接渲染自 skills/*.md 单一事实源，随包提供给所有新项目的 AI'}
              </p>
            </div>
            <code className="shrink-0 font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
              {MRCAP_UI_COMPONENTS.length} components · 4 themes · Tailwind v4
            </code>
          </header>

          {primaryTab === 'design-language' ? (
            <DesignLanguageView
              activeTheme={theme}
              activeScale={fontScale}
              onSelectTheme={handleThemeChange}
              onSelectScale={handleScaleChange}
            />
          ) : primaryTab === 'prompts' ? (
            <DesignPromptsView />
          ) : (
            <div className="space-y-5">
              {/* 顶部横向 9 组切换（对齐 OpenMigo 2.0 FoundationComponentsPanel） */}
              <div data-playground-switcher role="tablist" aria-label="基础组件故事分组">
                {FOUNDATION_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={group === g.id}
                    onClick={() => setGroup(g.id)}
                  >
                    {g.labelZh}
                  </button>
                ))}
              </div>

              {group === 'buttons' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="文字动作按钮"
                    titleEn="ActionButton"
                    description="2.0 默认 md 尺寸（min-h-8）自带图标间距，支持 solid / default / plain、sm / md / lg、busy 防抖动与禁用态。"
                    exportName="ActionButton"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <ActionButton variant="solid" tone="accent">主要动作</ActionButton>
                        <ActionButton variant="default" tone="neutral">次要动作</ActionButton>
                        <ActionButton variant="plain" tone="neutral">轻文字动作</ActionButton>
                        <ActionButton variant="default" tone="danger"><Trash2 size={14} />危险删除</ActionButton>
                        <ActionButton variant="solid" tone="accent" busy>提交保存</ActionButton>
                        <ActionButton variant="solid" tone="accent" disabled>禁用态</ActionButton>
                      </div>
                      <Divider label="三档尺寸（sm / md / lg）" />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <ActionButton size="sm" variant="default">紧凑 sm</ActionButton>
                        <ActionButton size="md" variant="default">标准 md（默认）</ActionButton>
                        <ActionButton size="lg" variant="solid" tone="accent">大号 lg</ActionButton>
                      </div>
                    </div>
                  </StoryBlock>
                  <StoryBlock
                    titleZh="基础按钮与图标按钮"
                    titleEn="Button · IconButton"
                    description="固定操作槽位，busy / hover / disabled 均不引发周围元素抖动。"
                    exportName="Button, IconButton"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button tone="accent">确认保存</Button>
                      <Button tone="neutral">取消</Button>
                      <Button tone="danger">重置</Button>
                      <Button tone="accent" busy>保存</Button>
                      <Divider orientation="vertical" />
                      <IconButton label="刷新" onClick={() => toast('已刷新', 'success')}><RefreshCw size={15} /></IconButton>
                      <IconButton label="设置"><Settings size={15} /></IconButton>
                      <IconButton label="搜索"><Search size={15} /></IconButton>
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'input-form' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="表单字段与输入框"
                    titleEn="FormField · TextField"
                    description="2.0 默认即 outlined 成品框（h-9、--input-bg、柔和焦点光环），自带前置图标与多行支持；仅嵌入复合容器时传 embedded。"
                    exportName="FormField, TextField"
                  >
                    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
                      <FormField
                        label="项目标识（输入空格看错误态）"
                        required
                        hint="仅使用小写字母与短横线，例如 mrcap-ui"
                        error={textVal.includes(' ') ? '项目标识不能包含空格' : undefined}
                      >
                        {({ controlId, describedBy }) => (
                          <TextField
                            id={controlId}
                            aria-describedby={describedBy}
                            aria-invalid={textVal.includes(' ')}
                            value={textVal}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTextVal(e.target.value)}
                            placeholder="例如 mrcap-ui"
                          />
                        )}
                      </FormField>
                      <FormField label="带搜索图标">
                        <TextField leadingIcon={<Search size={14} />} placeholder="搜索组件、变量或规范…" />
                      </FormField>
                      <FormField label="多行文本域">
                        <TextField multiline placeholder="支持多行输入，默认自带圆角边框与舒适行高…" />
                      </FormField>
                      <div className="space-y-3">
                        <FormField label="禁用态">
                          <TextField disabled defaultValue="只读配置项（已锁定）" />
                        </FormField>
                        <FormField label="嵌入无框态（embedded）">
                          <div className="rounded-[var(--radius-md)] border px-3 py-1.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}>
                            <TextField appearance="embedded" placeholder="用于聊天输入卡内部无框输入…" className="w-full" />
                          </div>
                        </FormField>
                      </div>
                    </div>
                  </StoryBlock>
                  <StoryBlock
                    titleZh="复选框与开关"
                    titleEn="CheckboxField · Switch"
                    description="CheckboxField 支持直接传 label 一行成组；Switch 提供 role=switch 与固定滑块轨道。"
                    exportName="CheckboxField, Switch"
                  >
                    <div className="flex flex-wrap items-center gap-8">
                      <CheckboxField checked={checked} onChange={(e) => setChecked(e.target.checked)} label="启用自动防退化门禁" />
                      <CheckboxField checked={false} disabled onChange={() => {}} label="禁用复选框" />
                      <Switch checked={sw} onChange={setSw} label="自动保存草稿" showLabel />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'selection' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="下拉、日期与整点时间"
                    titleEn="SelectField · DateField · TimeSelect"
                    description="全主题化 Portal 浮层，根治 Windows Chromium / Android WebView 原生蓝底与双箭头问题。"
                    exportName="SelectField, DateField, TimeSelect"
                  >
                    <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
                      <FormField label="语义主题">
                        <SelectField value={selVal} onChange={(e) => setSelVal(e.target.value)}>
                          {DESIGN_THEME_ASSETS.map((t) => (
                            <option key={t.id} value={t.id}>{t.labelZh}</option>
                          ))}
                        </SelectField>
                      </FormField>
                      <FormField label="日期选择">
                        <DateField value={dateVal} onChange={setDateVal} />
                      </FormField>
                      <FormField label="整点时间">
                        <TimeSelect value={timeVal} onChange={(e) => setTimeVal(e.target.value)} />
                      </FormField>
                    </div>
                  </StoryBlock>
                  <StoryBlock
                    titleZh="标签切换与分段选择"
                    titleEn="TabStrip · SegmentedControl"
                    description="兼顾桌面端紧凑态与移动端响应式触控热区。"
                    exportName="TabStrip, SegmentedControl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <TabStrip
                        activeId={tabVal}
                        onSelect={setTabVal}
                        label="示例标签切换"
                        items={[
                          { id: 'overview', label: '总览' },
                          { id: 'tokens', label: '变量' },
                          { id: 'gate', label: '门禁' },
                        ]}
                      />
                      <SegmentedControl
                        value={segVal}
                        onChange={setSegVal}
                        ariaLabel="密度选择"
                        items={[
                          { id: 'compact', label: '紧凑' },
                          { id: 'standard', label: '标准' },
                          { id: 'relaxed', label: '宽松' },
                        ]}
                      />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'overlay' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="模态对话框与提示浮层"
                    titleEn="ModalShell · Tooltip"
                    description="Portal 挂载到 --z-modal，支持 Esc 关闭与移动端 safe-area 避让。"
                    exportName="ModalShell, Tooltip"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <ActionButton variant="solid" tone="accent" onClick={() => setModalOpen(true)}>
                        打开模态对话框
                      </ActionButton>
                      <Tooltip label="纯说明提示浮层" shortcut="⌘K">
                        <ActionButton variant="default" tone="neutral">悬停看 Tooltip</ActionButton>
                      </Tooltip>
                    </div>
                    <ModalShell
                      open={modalOpen}
                      onClose={() => setModalOpen(false)}
                      ariaLabel="ModalShell 预览"
                      panelClassName="max-w-md space-y-4 p-5"
                    >
                      <div className="space-y-1">
                        <h2 className="text-[length:var(--type-title)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                          ModalShell 预览
                        </h2>
                        <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                          桌面端与移动端共用同一容器，自动处理安全区与键盘 Esc 关闭。
                        </p>
                      </div>
                      <div className="flex justify-end gap-2">
                        <ActionButton variant="default" tone="neutral" onClick={() => setModalOpen(false)}>关闭</ActionButton>
                        <ActionButton variant="solid" tone="accent" onClick={() => { setModalOpen(false); toast('已确认', 'success') }}>确认</ActionButton>
                      </div>
                    </ModalShell>
                  </StoryBlock>
                  <StoryBlock
                    titleZh="折叠披露与应用内确认"
                    titleEn="Disclosure · ConfirmPanel"
                    description="统一替换原生黑三角 details，高风险确认直接内嵌呈现。"
                    exportName="Disclosure, ConfirmPanel"
                  >
                    <div className="space-y-4">
                      <Disclosure summary="展开查看折叠面板内容" defaultOpen variant="card">
                        <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                          使用 Lucide 旋转箭头与 --motion-fast 过渡，在减少动效模式下自动静止。
                        </p>
                      </Disclosure>
                      <ConfirmPanel
                        title="确认重置外观为默认瓷青？"
                        description="会恢复「瓷青」浅色主题与标准 15px 字号。"
                        confirmLabel="确认重置"
                        cancelLabel="取消"
                        onConfirm={() => {
                          handleThemeChange('porcelain-blue')
                          handleScaleChange('md')
                          toast('已恢复默认瓷青主题', 'success')
                        }}
                        onCancel={() => toast('已取消', 'info')}
                      />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'badge-tag' && (
                <StoryBlock
                  titleZh="状态徽标与可移除标签"
                  titleEn="Badge · Tag"
                  description="Badge 用于紧凑状态标记，Tag 支持前置图标与可移除交互。"
                  exportName="Badge, Tag"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">默认</Badge>
                      <Badge tone="accent">进行中</Badge>
                      <Badge tone="success">已通过</Badge>
                      <Badge tone="warning">待确认</Badge>
                      <Badge tone="danger">失败</Badge>
                    </div>
                    <Divider />
                    <div className="flex flex-wrap items-center gap-2">
                      {tags.map((item) => (
                        <Tag
                          key={item}
                          tone="accent"
                          icon={<Sparkles size={12} />}
                          onRemove={() => setTags((prev) => prev.filter((t) => t !== item))}
                        >
                          {item}
                        </Tag>
                      ))}
                      {tags.length < 3 ? (
                        <ActionButton variant="plain" tone="accent" onClick={() => setTags(['React 19', 'Tailwind v4', 'OpenMigo'])}>
                          <Plus size={13} />恢复标签
                        </ActionButton>
                      ) : null}
                    </div>
                  </div>
                </StoryBlock>
              )}

              {group === 'state-feedback' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="行内提示条与全局 Toast"
                    titleEn="InlineNotice · ToastProvider"
                    description="Toast 支持按字数自适应停留时长、hover 暂停倒计时与四态语义色。"
                    exportName="InlineNotice, ToastProvider, useToast"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-end">
                        <ActionButton variant="default" tone="accent" onClick={() => toast('这是一条真实弹出的全局 Toast 通知', 'success')}>
                          <Bell size={14} />弹出真实 Toast
                        </ActionButton>
                      </div>
                      <InlineNotice tone="info">提示：mrcap-ui/styles.css 已内置 Tailwind v4 自动扫描指令。</InlineNotice>
                      <InlineNotice tone="success">校验通过：9 条 AST 防退化门禁 0 违规。</InlineNotice>
                      <InlineNotice tone="warning">注意：发版前请先运行 npm run verify。</InlineNotice>
                      <InlineNotice tone="danger">错误：检测到未受控的原生表单控件。</InlineNotice>
                      <Divider />
                      <ToastPreview
                        items={[
                          { id: 1, type: 'success', message: '已保存设置并同步到全部主题' },
                          { id: 2, type: 'error', message: '网络连接超时，请稍后重试' },
                        ]}
                      />
                    </div>
                  </StoryBlock>
                  <StoryBlock
                    titleZh="空态与错误态"
                    titleEn="EmptyState · ErrorState"
                    description="保持全宽贴顶基线，不外套居中大留白容器。"
                    exportName="EmptyState, ErrorState"
                  >
                    <div className="space-y-4">
                      <EmptyState icon={<Folder size={20} />} title="暂无记录" description="新建第一条内容后将在这里展示。" />
                      <ErrorState title="读取失败" description="无法连接到本地服务。" action={<ActionButton variant="default" tone="neutral">重试</ActionButton>} />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'loading-progress' && (
                <StoryBlock
                  titleZh="加载指示器、进度条与骨架屏"
                  titleEn="Spinner · Progress · Skeleton"
                  description="全部尊重 prefers-reduced-motion 并内置无障碍语义属性。"
                  exportName="Spinner, Progress, Skeleton"
                >
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-6">
                      <Spinner size="sm" showLabel label="加载中（sm）" />
                      <Spinner size="md" showLabel label="同步中（md）" />
                      <Spinner size="lg" showLabel label="构建中（lg）" />
                    </div>
                    <Divider />
                    <div className="max-w-lg space-y-3">
                      <Progress label="构建进度" value={68} showValue tone="accent" />
                      <Progress label="门禁通过率" value={100} showValue tone="success" size="sm" />
                      <Progress label="等待响应" tone="warning" />
                    </div>
                    <Divider />
                    <div className="flex max-w-lg items-start gap-3">
                      <Skeleton variant="circle" width={40} height={40} />
                      <div className="flex-1">
                        <Skeleton variant="text" lines={3} />
                      </div>
                    </div>
                  </div>
                </StoryBlock>
              )}

              {group === 'cards-media' && (
                <StoryBlock
                  titleZh="指标条与语义卡片"
                  titleEn="MetricStrip · SurfaceCard"
                  description="统一卡片圆角、边线与低噪声数据摘要展示。"
                  exportName="MetricStrip, SurfaceCard"
                >
                  <div className="space-y-4">
                    <MetricStrip
                      items={[
                        { label: '基础组件', value: String(MRCAP_UI_COMPONENTS.length) },
                        { label: '正式主题', value: '4 套' },
                        { label: 'AST 门禁规则', value: '9 条' },
                      ]}
                    />
                    <SurfaceCard className="p-4">
                      <p className="text-[length:var(--type-body)]" style={{ color: 'var(--text-primary)' }}>
                        SurfaceCard 与 MediaGalleryCard、ImageViewer、ImagePreviewImage 共享同一卡片边界与图框预设。
                      </p>
                    </SurfaceCard>
                  </div>
                </StoryBlock>
              )}

              {group === 'layout-nav' && (
                <StoryBlock
                  titleZh="页面标题、详情顶栏、子工具栏与滚动区"
                  titleEn="PageHeader · DetailHeader · WorkspaceSubtoolbar · ScrollArea"
                  description="统一页头文字阶梯、44px 工具条与 6px 隐形悬停滚动条。"
                  exportName="PageHeader, DetailHeader, WorkspaceSubtoolbar, ScrollArea"
                >
                  <div className="space-y-4">
                    <PageHeader
                      eyebrow="页面标题示例"
                      title="文档与资产中心"
                      subtitle="标题与操作槽自动对齐，窄屏自动换行不挤压。"
                      actions={<ActionButton variant="default" tone="accent">新建</ActionButton>}
                    />
                    <DetailHeader backLabel="返回列表" onBack={() => toast('触发返回动作', 'info')} alignReading={false} />
                    <WorkspaceSubtoolbar
                      leading={<span className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>工作区子工具栏（44px 固定高度）</span>}
                      trailing={<ActionButton variant="plain" tone="accent"><Check size={14} />完成</ActionButton>}
                    />
                    <ScrollArea className="h-32 rounded-[var(--radius-md)] border p-3" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="space-y-2 text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <p key={idx}>第 {idx + 1} 行：ScrollArea 自动复用 6px 隐形悬停滚动条与稳定槽位基线。</p>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </StoryBlock>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
