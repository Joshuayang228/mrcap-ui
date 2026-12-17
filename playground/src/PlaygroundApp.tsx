import { useState } from 'react'
import { Bell, Check, Folder, Plus, RefreshCw, Search, Settings, Sparkles, Trash2 } from 'lucide-react'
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
  PopoverSurface,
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

export function PlaygroundApp() {
  const { toast } = useToast()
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

  const activeGroup = FOUNDATION_GROUPS.find((g) => g.id === group) ?? FOUNDATION_GROUPS[0]
  const groupComponents = getComponentsByGroup(group)

  const handleThemeChange = (next: ThemeId) => {
    setTheme(next)
    applyMrcapTheme(next)
  }

  const handleScaleChange = (next: FontScaleId) => {
    setFontScale(next)
    applyMrcapFontScale(next)
  }

  return (
    <div className="flex min-h-dvh flex-col md:flex-row" style={{ background: 'var(--bg-primary)' }}>
      {/* 左侧导航栏 */}
      <aside
        className="w-full shrink-0 border-b p-4 md:w-64 md:border-r md:border-b-0"
        style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mb-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              mrcap-ui
            </span>
            <Badge tone="accent">v0.1.0</Badge>
          </div>
          <p className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
            共 {MRCAP_UI_COMPONENTS.length} 个基础组件 · 4 套语义主题
          </p>
        </div>

        {/* 主题与字号控制 */}
        <div className="mb-4 space-y-2.5 rounded-[var(--radius-card)] border p-3" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-[length:var(--type-meta)] font-medium" style={{ color: 'var(--text-secondary)' }}>
            主题切换
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {DESIGN_THEME_ASSETS.map((t) => (
              <ActionButton
                key={t.id}
                variant={theme === t.id ? 'solid' : 'default'}
                tone={theme === t.id ? 'accent' : 'neutral'}
                onClick={() => handleThemeChange(t.id)}
                className="w-full justify-start"
              >
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: t.representativeColor }}
                  aria-hidden="true"
                />
                <span>{t.labelZh}</span>
              </ActionButton>
            ))}
          </div>
          <Divider />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-secondary)' }}>
              字号
            </span>
            <SegmentedControl
              ariaLabel="全局字号缩放"
              value={fontScale}
              onChange={(v) => handleScaleChange(v as FontScaleId)}
              items={FONT_SCALE_ASSETS.map((s) => ({ id: s.id, label: s.labelZh }))}
            />
          </div>
        </div>

        {/* 分组目录 */}
        <nav aria-label="基础组件分组" className="space-y-1">
          {FOUNDATION_GROUPS.map((g) => {
            const count = getComponentsByGroup(g.id).length
            const active = g.id === group
            return (
              <ActionButton
                key={g.id}
                variant={active ? 'default' : 'plain'}
                tone={active ? 'accent' : 'neutral'}
                onClick={() => setGroup(g.id)}
                className="w-full justify-between"
              >
                <span>{g.labelZh}</span>
                <span className="text-[length:var(--type-meta)] opacity-70">{count}</span>
              </ActionButton>
            )
          })}
        </nav>
      </aside>

      {/* 右侧主画布 */}
      <ScrollArea className="flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <PageHeader
            eyebrow="Foundation 展厅"
            title={activeGroup.labelZh}
            subtitle={activeGroup.descriptionZh}
            actions={
              <ActionButton
                variant="solid"
                tone="accent"
                onClick={() => toast(`已切换到「${activeGroup.labelZh}」分组`, 'info')}
              >
                <Bell size={14} />
                触发 Toast
              </ActionButton>
            }
          />

          {/* 当前分组登记清单 */}
          <div className="flex flex-wrap gap-1.5">
            {groupComponents.map((c) => (
              <Tag key={c.key} tone="neutral">
                <span>{c.labelZh}</span>
                <span className="ml-1 text-[10px] opacity-60">{c.labelEn}</span>
              </Tag>
            ))}
          </div>

          {/* 交互样张区 */}
          {group === 'buttons' && (
            <SurfaceCard className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <ActionButton variant="solid" tone="accent">主要动作</ActionButton>
                <ActionButton variant="default" tone="neutral">次要动作</ActionButton>
                <ActionButton variant="plain" tone="neutral">轻文字动作</ActionButton>
                <ActionButton variant="default" tone="danger"><Trash2 size={14} />删除</ActionButton>
                <ActionButton variant="solid" tone="accent" disabled>禁用态</ActionButton>
              </div>
              <Divider label="基础按钮与图标按钮" />
              <div className="flex flex-wrap items-center gap-2.5">
                <Button tone="accent">确认保存</Button>
                <Button tone="neutral">取消</Button>
                <IconButton label="刷新" onClick={() => toast('已刷新', 'success')}><RefreshCw size={15} /></IconButton>
                <IconButton label="设置"><Settings size={15} /></IconButton>
                <IconButton label="搜索"><Search size={15} /></IconButton>
              </div>
            </SurfaceCard>
          )}

          {group === 'input-form' && (
            <SurfaceCard className="space-y-4 p-5">
              <FormField
                label="项目名称"
                required
                hint="仅使用小写字母与短横线，例如 mrcap-ui"
                error={textVal.includes(' ') ? '项目名称不能包含空格' : undefined}
              >
                {({ controlId, describedBy }) => (
                  <TextField
                    id={controlId}
                    aria-describedby={describedBy}
                    aria-invalid={textVal.includes(' ')}
                    value={textVal}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTextVal(e.target.value)}
                    placeholder="输入名称（输入空格可预览错误态）"
                  />
                )}
              </FormField>
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[length:var(--type-control)]" style={{ color: 'var(--text-primary)' }}>
                  <CheckboxField checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                  <span>启用自动防退化门禁</span>
                </label>
                <Switch checked={sw} onChange={setSw} label="自动保存草稿" showLabel />
              </div>
            </SurfaceCard>
          )}

          {group === 'selection' && (
            <SurfaceCard className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label="主题下拉选择">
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
              <Divider />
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
            </SurfaceCard>
          )}

          {group === 'overlay' && (
            <SurfaceCard className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton variant="solid" tone="accent" onClick={() => setModalOpen(true)}>
                  打开模态对话框
                </ActionButton>
                <Tooltip label="提示浮层只展示纯说明文本" shortcut="⌘K">
                  <ActionButton variant="default" tone="neutral">悬停看 Tooltip</ActionButton>
                </Tooltip>
              </div>
              <Disclosure summary="展开查看折叠面板内容" defaultOpen variant="card">
                <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                  折叠面板使用统一的 --motion-fast 动效，并在 prefers-reduced-motion 下自动停用动画。
                </p>
              </Disclosure>
              <ConfirmPanel
                title="确认重置主题设置？"
                description="将恢复为默认「瓷青」浅色主题与标准 15px 字号。"
                confirmLabel="确认重置"
                cancelLabel="取消"
                onConfirm={() => {
                  handleThemeChange('porcelain-blue')
                  handleScaleChange('md')
                  toast('已恢复默认主题与字号', 'success')
                }}
                onCancel={() => toast('已取消操作', 'info')}
              />
              <PopoverSurface open={false} onClose={() => {}} className="max-w-xs p-3">
                <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                  PopoverSurface 统一承载 --dropdown-bg 与 --z-popover 层级。
                </p>
              </PopoverSurface>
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
                    桌面端和 Capacitor 移动端共用同一模态容器，自动避让顶部刘海与底部手势区。
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <ActionButton variant="default" tone="neutral" onClick={() => setModalOpen(false)}>关闭</ActionButton>
                  <ActionButton variant="solid" tone="accent" onClick={() => { setModalOpen(false); toast('操作已确认', 'success') }}>确认</ActionButton>
                </div>
              </ModalShell>
            </SurfaceCard>
          )}

          {group === 'badge-tag' && (
            <SurfaceCard className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">默认</Badge>
                <Badge tone="accent">进行中</Badge>
                <Badge tone="success">已通过</Badge>
                <Badge tone="danger">失败</Badge>
              </div>
              <Divider label="可移除芯片 Tag" />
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
            </SurfaceCard>
          )}

          {group === 'state-feedback' && (
            <div className="space-y-4">
              <SurfaceCard className="space-y-3 p-5">
                <InlineNotice tone="info">提示：样式已内置 Tailwind v4 自动扫描指令。</InlineNotice>
                <InlineNotice tone="success">校验通过：全部 AST 防退化门禁 0 违规。</InlineNotice>
                <InlineNotice tone="warning">注意：发版 Tag 前请先执行 npm run verify。</InlineNotice>
                <InlineNotice tone="danger">错误：检测到未受控的原生表单控件。</InlineNotice>
              </SurfaceCard>
              <SurfaceCard className="p-5">
                <ToastPreview
                  items={[
                    { id: 1, type: 'success', message: '已保存设置并同步到全部主题' },
                    { id: 2, type: 'error', message: '网络连接超时，请稍后重试' },
                  ]}
                />
              </SurfaceCard>
              <EmptyState icon={<Folder size={20} />} title="暂无记录" description="新建第一条内容后将在这里展示。" />
              <ErrorState title="读取失败" description="无法连接到本地服务。" action={<ActionButton variant="default" tone="neutral">重试</ActionButton>} />
            </div>
          )}

          {group === 'loading-progress' && (
            <SurfaceCard className="space-y-5 p-5">
              <div className="flex flex-wrap items-center gap-6">
                <Spinner size="sm" showLabel label="加载中（sm）" />
                <Spinner size="md" showLabel label="同步中（md）" />
                <Spinner size="lg" showLabel label="构建中（lg）" />
              </div>
              <Divider />
              <div className="space-y-3">
                <Progress label="上传进度" value={68} showValue tone="accent" />
                <Progress label="测试通过率" value={100} showValue tone="success" size="sm" />
                <Progress label="不确定进度" tone="warning" />
              </div>
              <Divider />
              <div className="flex items-start gap-3">
                <Skeleton variant="circle" width={40} height={40} />
                <div className="flex-1 space-y-2">
                  <Skeleton variant="text" lines={3} />
                </div>
              </div>
            </SurfaceCard>
          )}

          {group === 'cards-media' && (
            <div className="space-y-4">
              <MetricStrip
                items={[
                  { label: '基础组件', value: String(MRCAP_UI_COMPONENTS.length) },
                  { label: '正式主题', value: '4 套' },
                  { label: 'AST 门禁规则', value: '9 条' },
                ]}
              />
              <SurfaceCard className="p-5">
                <p className="text-[length:var(--type-body)]" style={{ color: 'var(--text-primary)' }}>
                  SurfaceCard 统一使用 --card-bg 与 --radius-card，配合 MetricStrip、MediaGalleryCard 与 ImageViewer 覆盖图文卡片场景。
                </p>
              </SurfaceCard>
            </div>
          )}

          {group === 'layout-nav' && (
            <SurfaceCard className="space-y-4 p-5">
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
            </SurfaceCard>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
