import { useRef, useState, type ReactNode } from 'react'
import {
  Bell,
  Blocks,
  BookOpen,
  Check,
  ChevronDown,
  Command,
  Copy,
  Folder,
  MoreHorizontal,
  Palette,
  PanelRight,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  ActionButton,
  Avatar,
  Badge,
  Button,
  CheckboxField,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  ConfirmPanel,
  ContextMenu,
  DataTable,
  DateField,
  DESIGN_THEME_ASSETS,
  DetailHeader,
  Disclosure,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyState,
  ErrorState,
  FONT_SCALE_ASSETS,
  FormField,
  FOUNDATION_GROUPS,
  IconButton,
  ImagePreviewImage,
  InlineNotice,
  MetricStrip,
  ModalShell,
  MRCAP_UI_COMPONENTS,
  PageHeader,
  Progress,
  RadioGroup,
  ResizeHandle,
  ScrollArea,
  SegmentedControl,
  SelectField,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  TabStrip,
  Tag,
  TextField,
  TimeSelect,
  ToastPreview,
  Tooltip,
  useSurfaceTheme,
  useToast,
  WorkspaceSubtoolbar,
  applyMrcapFontScale,
  applyMrcapTheme,
  normalizeThemeId,
  type FontScaleId,
  type FoundationGroupId,
  type ThemeId,
} from 'mrcap-ui'
import { DesignLanguageView } from './DesignLanguageView'
import { DesignPromptsView } from './DesignPromptsView'
import { MobileShowcaseView } from './MobileShowcaseView'

type PrimaryTab = 'design-language' | 'components' | 'prompts'

/**
 * 极简 2.0 组件样张块：
 * 遵守零废话铁律——不强行堆砌灰色说明书副标题；import 语句收进右上角轻复制图标，不抢视觉重心。
 */
function StoryBlock({
  titleZh,
  titleEn,
  hint,
  exportName,
  children,
}: {
  titleZh: string
  titleEn: string
  hint?: string
  exportName: string
  children: ReactNode
}) {
  const { toast } = useToast()
  const [copied, setCopied] = useState(false)
  const snippet = `import { ${exportName} } from 'mrcap-ui'`

  const copyImport = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      toast(`已复制 ${snippet}`, 'success')
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      toast('复制失败', 'error')
    }
  }

  return (
    <section className="playground-story-block p-5">
      <div
        className="mb-4 flex items-center justify-between gap-2 border-b pb-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="text-[length:var(--type-body)] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {titleZh}
            </h3>
            <span className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
              {titleEn}
            </span>
          </div>
          {hint ? (
            <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
              {hint}
            </p>
          ) : null}
        </div>
        <IconButton label={`复制 ${exportName} 导入语句`} title="复制导入" size={28} onClick={copyImport}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </IconButton>
      </div>
      <div>{children}</div>
    </section>
  )
}

export function PlaygroundApp() {
  const { toast } = useToast()
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('design-language')
  const [theme, setTheme] = useState<ThemeId>(() => normalizeThemeId(document.documentElement.dataset.theme))
  const [fontScale, setFontScale] = useState<FontScaleId>(() => {
    const scale = document.documentElement.dataset.fontScale
    return scale === 'sm' || scale === 'lg' ? scale : 'md'
  })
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
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [drawerSide, setDrawerSide] = useState<'right' | 'bottom' | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [comboVal, setComboVal] = useState('mrcap-ui')
  const [radioVal, setRadioVal] = useState('local')
  const [sliderVal, setSliderVal] = useState(72)
  const [splitLeftPx, setSplitLeftPx] = useState(200)
  const [tags, setTags] = useState(['React 19', 'Tailwind v4', 'OpenMigo'])
  const rootRef = useRef<HTMLDivElement>(null)
  const surfaceTheme = useSurfaceTheme(rootRef)

  const handleThemeChange = (next: ThemeId) => {
    setTheme(next)
    applyMrcapTheme(next)
  }

  const handleScaleChange = (next: FontScaleId) => {
    setFontScale(next)
    applyMrcapFontScale(next)
  }

  return (
    <div ref={rootRef} className="flex h-dvh min-h-0 w-full flex-col md:flex-row">
      {/* 左侧轻盈一级导航 */}
      <aside
        className="playground-nav scrollbar-hover flex w-full shrink-0 flex-col justify-between border-b px-3 py-4 md:w-[220px] md:border-r md:border-b-0"
        style={{ borderColor: 'var(--border-subtle)' }}
        aria-label="mrcap-ui 展厅导航"
      >
        <div>
          <div className="mb-5 flex items-center justify-between px-2.5">
            <span className="font-display text-[length:var(--type-title)] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              mrcap-ui
            </span>
            <Badge tone="accent">v0.6.1</Badge>
          </div>

          <nav className="space-y-0.5" aria-label="一级视图">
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
                  className={`flex w-full justify-start gap-2.5 rounded-lg border-0 px-2.5 py-2 text-left text-[length:var(--type-control)] transition hover:bg-[var(--hover-overlay)] ${active ? 'font-medium' : 'font-normal'}`}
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
          </nav>
        </div>

        {/* 底部极简主题与字号速切 */}
        <div className="space-y-2.5 border-t px-2 pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
              主题
            </span>
            <div className="flex items-center gap-1.5">
              {DESIGN_THEME_ASSETS.map((t) => {
                const active = theme === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.labelZh}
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
            <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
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
                    className="cursor-pointer rounded px-1.5 py-0.5 text-[length:var(--type-meta)] transition"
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

      {/* 右侧主画布 */}
      <main className="playground-main scrollbar-stable min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6 sm:px-10 sm:py-8">
        <div className="mx-auto w-full max-w-6xl">
          <header className="playground-page-header mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b pb-4">
            <h1 className="shrink-0 text-[length:var(--type-title)] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {primaryTab === 'design-language' ? '设计语言' : primaryTab === 'components' ? '基础组件' : '设计规范'}
            </h1>
            <code className="shrink-0 font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
              {MRCAP_UI_COMPONENTS.length} 组件 · 18 条 AST 门禁 · 4 份规范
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
              <div data-playground-switcher role="tablist" aria-label="基础组件分组">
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
                  <StoryBlock titleZh="文字动作按钮" titleEn="ActionButton" exportName="ActionButton">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <ActionButton variant="solid" tone="accent">保存修改</ActionButton>
                        <ActionButton variant="default" tone="neutral">取消</ActionButton>
                        <ActionButton variant="plain" tone="neutral">次级动作</ActionButton>
                        <ActionButton variant="default" tone="danger"><Trash2 size={14} />删除</ActionButton>
                        <ActionButton variant="solid" tone="accent" busy>提交保存</ActionButton>
                        <ActionButton variant="solid" tone="accent" disabled>禁用态</ActionButton>
                      </div>
                      <Divider label="sm / md / lg" />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <ActionButton size="sm" variant="default">紧凑 sm</ActionButton>
                        <ActionButton size="md" variant="default">标准 md</ActionButton>
                        <ActionButton size="lg" variant="solid" tone="accent">大号 lg</ActionButton>
                      </div>
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="基础按钮与图标按钮" titleEn="Button · IconButton" exportName="Button, IconButton">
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
                    hint="输入空格可实时预览错误态"
                    exportName="FormField, TextField"
                  >
                    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
                      <FormField
                        label="项目标识"
                        required
                        error={textVal.includes(' ') ? '不能包含空格' : undefined}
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
                        <TextField leadingIcon={<Search size={14} />} placeholder="搜索组件或规范…" />
                      </FormField>
                      <FormField label="多行文本域">
                        <TextField multiline placeholder="输入多行内容…" />
                      </FormField>
                      <div className="space-y-3">
                        <FormField label="禁用态">
                          <TextField disabled defaultValue="已锁定只读项" />
                        </FormField>
                        <FormField label="嵌入无框态（embedded）">
                          <div className="rounded-[var(--radius-md)] border px-3 py-1.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}>
                            <TextField appearance="embedded" placeholder="聊天输入卡内部无框态…" className="w-full" />
                          </div>
                        </FormField>
                      </div>
                    </div>
                  </StoryBlock>
                  <StoryBlock
                    titleZh="复选框、开关、单选组与滑块"
                    titleEn="CheckboxField · Switch · RadioGroup · Slider"
                    exportName="CheckboxField, Switch, RadioGroup, Slider"
                  >
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center gap-8">
                        <CheckboxField checked={checked} onChange={(e) => setChecked(e.target.checked)} label="启用自动防退化门禁" />
                        <CheckboxField checked={false} disabled onChange={() => {}} label="禁用复选框" />
                        <Switch checked={sw} onChange={setSw} label="自动保存草稿" showLabel />
                      </div>
                      <Divider />
                      <RadioGroup
                        variant="cards"
                        ariaLabel="运行模式"
                        value={radioVal}
                        onChange={setRadioVal}
                        options={[
                          { value: 'local', label: '本地优先', description: '本机 SQLite 存储，离线可用' },
                          { value: 'cloud', label: '云端同步', description: '跨设备加密同步' },
                        ]}
                      />
                      <div className="max-w-md">
                        <Slider label="播报语速" value={sliderVal} onChange={setSliderVal} min={50} max={150} step={5} unit="%" />
                      </div>
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'selection' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="下拉、可搜索选择、日期与整点时间"
                    titleEn="SelectField · Combobox · DateField · TimeSelect"
                    exportName="SelectField, Combobox, DateField, TimeSelect"
                  >
                    <div className="grid max-w-3xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <FormField label="语义主题">
                        <SelectField value={selVal} onChange={(e) => setSelVal(e.target.value)}>
                          {DESIGN_THEME_ASSETS.map((t) => (
                            <option key={t.id} value={t.id}>{t.labelZh}</option>
                          ))}
                        </SelectField>
                      </FormField>
                      <FormField label="可搜索选择">
                        <Combobox
                          ariaLabel="选择仓库"
                          value={comboVal}
                          onChange={setComboVal}
                          options={[
                            { value: 'mrcap-ui', label: 'mrcap-ui', description: '前端 Foundation 中台' },
                            { value: 'openmigo', label: 'OpenMigo', description: '桌面 AI 伙伴' },
                            { value: 'scene-speak', label: 'SceneSpeak', description: '场景口语系统' },
                            { value: 'aithoughts', label: 'AIthoughts.cn', description: '个人站点' },
                          ]}
                        />
                      </FormField>
                      <FormField label="日期选择">
                        <DateField value={dateVal} onChange={setDateVal} />
                      </FormField>
                      <FormField label="整点时间">
                        <TimeSelect value={timeVal} onChange={(e) => setTimeVal(e.target.value)} />
                      </FormField>
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="标签切换与分段选择" titleEn="TabStrip · SegmentedControl" exportName="TabStrip, SegmentedControl">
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
                    titleZh="模态框、抽屉与命令面板"
                    titleEn="ModalShell · ConfirmDialog · Drawer · CommandPalette"
                    exportName="ModalShell, ConfirmDialog, Drawer, CommandPalette"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <ActionButton variant="solid" tone="accent" onClick={() => setModalOpen(true)}>
                        模态框
                      </ActionButton>
                      <ActionButton variant="default" tone="danger" onClick={() => setConfirmDialogOpen(true)}>
                        危险确认
                      </ActionButton>
                      <ActionButton variant="default" onClick={() => setDrawerSide('right')}>
                        <PanelRight size={14} />右侧抽屉
                      </ActionButton>
                      <ActionButton variant="default" onClick={() => setDrawerSide('bottom')}>
                        底部 BottomSheet
                      </ActionButton>
                      <ActionButton variant="default" onClick={() => setCmdOpen(true)}>
                        <Command size={14} />命令面板 ⌘K
                      </ActionButton>
                      <Tooltip label="搜索命令" shortcut="⌘K">
                        <ActionButton variant="plain">Tooltip</ActionButton>
                      </Tooltip>
                    </div>
                    <ModalShell
                      open={modalOpen}
                      onClose={() => setModalOpen(false)}
                      ariaLabel="ModalShell 预览"
                      panelClassName="max-w-md space-y-4 p-5"
                    >
                      <h2 className="text-[length:var(--type-title)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                        ModalShell
                      </h2>
                      <p className="text-[length:var(--type-body)]" style={{ color: 'var(--text-secondary)' }}>
                        支持 Esc 关闭与移动端安全区避让。
                      </p>
                      <div className="flex justify-end gap-2">
                        <ActionButton variant="plain" onClick={() => setModalOpen(false)}>取消</ActionButton>
                        <ActionButton variant="solid" tone="accent" onClick={() => { setModalOpen(false); toast('已保存', 'success') }}>保存</ActionButton>
                      </div>
                    </ModalShell>
                    <ConfirmDialog
                      open={confirmDialogOpen}
                      title="删除这条记录？"
                      description="删除后无法恢复。"
                      confirmLabel="删除记录"
                      tone="danger"
                      onClose={() => setConfirmDialogOpen(false)}
                      onConfirm={() => {
                        setConfirmDialogOpen(false)
                        toast('已删除记录', 'success')
                      }}
                    />
                    <Drawer
                      open={drawerSide !== null}
                      side={drawerSide ?? 'right'}
                      onClose={() => setDrawerSide(null)}
                      title={drawerSide === 'bottom' ? '底部操作面板' : '侧边抽屉'}
                      footer={
                        <div className="flex justify-end gap-2">
                          <ActionButton variant="plain" onClick={() => setDrawerSide(null)}>取消</ActionButton>
                          <ActionButton variant="solid" tone="accent" onClick={() => { setDrawerSide(null); toast('已应用', 'success') }}>应用</ActionButton>
                        </div>
                      }
                    >
                      <p className="text-[length:var(--type-body)] leading-6" style={{ color: 'var(--text-secondary)' }}>
                        同一套 Drawer 原语兼顾桌面端侧滑与移动端 BottomSheet。
                      </p>
                    </Drawer>
                    <CommandPalette
                      open={cmdOpen}
                      onClose={() => setCmdOpen(false)}
                      items={[
                        { id: 'theme-blue', label: '切换瓷青', group: '主题', shortcut: '1', onSelect: () => handleThemeChange('porcelain-blue') },
                        { id: 'theme-stone', label: '切换曜石', group: '主题', shortcut: '2', onSelect: () => handleThemeChange('yao-stone') },
                        { id: 'theme-smoke', label: '切换松烟', group: '主题', shortcut: '3', onSelect: () => handleThemeChange('song-smoke') },
                        { id: 'theme-plum', label: '切换绛紫', group: '主题', shortcut: '4', onSelect: () => handleThemeChange('deep-plum') },
                        { id: 'toast', label: '发送通知', group: '动作', shortcut: 'T', onSelect: () => toast('来自命令面板', 'info') },
                      ]}
                    />
                  </StoryBlock>
                  <StoryBlock titleZh="下拉菜单与右键菜单" titleEn="DropdownMenu · ContextMenu" exportName="DropdownMenu, ContextMenu">
                    <div className="flex flex-wrap items-center gap-4">
                      <DropdownMenu
                        trigger={
                          <ActionButton variant="default">
                            <MoreHorizontal size={14} />更多<ChevronDown size={13} />
                          </ActionButton>
                        }
                        items={[
                          { id: 'copy', label: '复制链接', icon: <Copy size={13} />, shortcut: '⌘C', onSelect: () => toast('已复制链接', 'success') },
                          { id: 'settings', label: '打开设置', icon: <Settings size={13} />, shortcut: '⌘,', onSelect: () => toast('打开设置', 'info') },
                          { id: 'delete', label: '删除项目', icon: <Trash2 size={13} />, tone: 'danger', dividerBefore: true, onSelect: () => toast('触发删除', 'warning') },
                        ]}
                      />
                      <ContextMenu
                        items={[
                          { id: 'rename', label: '重命名', shortcut: 'F2', onSelect: () => toast('重命名', 'info') },
                          { id: 'dup', label: '创建副本', shortcut: '⌘D', onSelect: () => toast('已创建副本', 'success') },
                          { id: 'del', label: '移入回收站', tone: 'danger', dividerBefore: true, onSelect: () => toast('已移入回收站', 'warning') },
                        ]}
                      >
                        <div
                          className="rounded-[var(--radius-md)] border border-dashed px-4 py-2 text-[length:var(--type-caption)] select-none"
                          style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)', background: 'var(--bg-primary)' }}
                        >
                          右键此区域预览 ContextMenu
                        </div>
                      </ContextMenu>
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="折叠披露与应用内确认" titleEn="Disclosure · ConfirmPanel" exportName="Disclosure, ConfirmPanel">
                    <div className="space-y-4">
                      <Disclosure summary="高级参数" defaultOpen variant="card">
                        <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                          折叠区默认收敛低频设置项。
                        </p>
                      </Disclosure>
                      <ConfirmPanel
                        title="重置外观为默认瓷青？"
                        description="将恢复瓷青主题与标准字号。"
                        confirmLabel="重置外观"
                        cancelLabel="取消"
                        onConfirm={() => {
                          handleThemeChange('porcelain-blue')
                          handleScaleChange('md')
                          toast('已恢复默认瓷青', 'success')
                        }}
                        onCancel={() => toast('已取消', 'info')}
                      />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'badge-tag' && (
                <div className="space-y-4">
                  <StoryBlock titleZh="徽标与可移除标签" titleEn="Badge · Tag" exportName="Badge, Tag">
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
                          <ActionButton size="sm" variant="plain" tone="accent" onClick={() => setTags(['React 19', 'Tailwind v4', 'OpenMigo'])}>
                            <Plus size={13} />恢复
                          </ActionButton>
                        ) : null}
                      </div>
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="语义头像" titleEn="Avatar" exportName="Avatar">
                    <div className="flex flex-wrap items-center gap-4">
                      <Avatar name="瓶盖" size="xs" />
                      <Avatar name="OpenMigo" size="sm" status="online" />
                      <Avatar name="SceneSpeak" size="md" status="busy" />
                      <Avatar name="MrCap" size="lg" status="offline" />
                      <Avatar name="AI" size="xl" status="online" />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'state-feedback' && (
                <div className="space-y-4">
                  <StoryBlock titleZh="行内提示与全局 Toast" titleEn="InlineNotice · ToastProvider" exportName="InlineNotice, ToastProvider, useToast">
                    <div className="space-y-3">
                      <div className="flex justify-end">
                        <ActionButton size="sm" variant="default" tone="accent" onClick={() => toast('保存成功并已同步', 'success')}>
                          <Bell size={14} />弹出 Toast
                        </ActionButton>
                      </div>
                      <InlineNotice tone="info">已启用 Tailwind v4 自动扫描。</InlineNotice>
                      <InlineNotice tone="success">18 条 AST 防退化门禁 0 违规。</InlineNotice>
                      <InlineNotice tone="warning">发版前请先运行 npm run verify。</InlineNotice>
                      <InlineNotice tone="danger">检测到未受控的原生表单控件。</InlineNotice>
                      <Divider />
                      <ToastPreview
                        items={[
                          { id: 1, type: 'success', message: '已保存设置并同步到全部主题' },
                          { id: 2, type: 'error', message: '网络连接超时，请稍后重试' },
                        ]}
                      />
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="空态与错误态" titleEn="EmptyState · ErrorState" exportName="EmptyState, ErrorState">
                    <div className="space-y-4">
                      <EmptyState icon={<Folder size={20} />} title="暂无记录" description="新建第一条内容后将在这里展示。" />
                      <ErrorState title="读取失败" description="无法连接到本地服务。" action={<ActionButton size="sm" variant="default">重试</ActionButton>} />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'loading-progress' && (
                <StoryBlock titleZh="加载指示器、进度条与骨架屏" titleEn="Spinner · Progress · Skeleton" exportName="Spinner, Progress, Skeleton">
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-6">
                      <Spinner size="sm" showLabel label="sm" />
                      <Spinner size="md" showLabel label="md" />
                      <Spinner size="lg" showLabel label="lg" />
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
                <div className="space-y-4">
                  <StoryBlock titleZh="指标条与轻量数据表格" titleEn="MetricStrip · DataTable" exportName="MetricStrip, DataTable">
                    <div className="space-y-4">
                      <MetricStrip
                        items={[
                          { label: '基础组件', value: String(MRCAP_UI_COMPONENTS.length) },
                          { label: '正式主题', value: '4 套' },
                          { label: 'AST 门禁', value: '18 条' },
                          { label: 'AI 规范', value: '4 份' },
                        ]}
                      />
                      <DataTable
                        columns={[
                          { key: 'name', header: '项目', render: (r) => <span className="font-medium">{r.name}</span> },
                          { key: 'role', header: '定位', render: (r) => <span style={{ color: 'var(--text-secondary)' }}>{r.role}</span> },
                          { key: 'status', header: '状态', align: 'right', render: (r) => <Badge tone={r.tone}>{r.status}</Badge> },
                        ]}
                        data={[
                          { id: '1', name: 'mrcap-ui', role: '前端 Foundation 中台', status: 'v0.6.1', tone: 'accent' as const },
                          { id: '2', name: 'SceneSpeak', role: '场景口语成长系统', status: '已接入', tone: 'success' as const },
                          { id: '3', name: 'OpenMigo', role: '开源桌面 AI 伙伴', status: '待切入', tone: 'warning' as const },
                        ]}
                        getRowKey={(r) => r.id}
                        onRowClick={(r) => toast(`查看 ${r.name}`, 'info')}
                      />
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="可放大图片与全屏预览" titleEn="ImagePreviewImage · ImageViewer" exportName="ImagePreviewImage, ImageViewer">
                    <div className="max-w-xs">
                      <ImagePreviewImage
                        src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='420' viewBox='0 0 640 420'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23216f8b'/%3E%3Cstop offset='100%25' stop-color='%23317b66'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='420' fill='url(%23g)'/%3E%3Ccircle cx='490' cy='110' r='70' fill='rgba(255,255,255,0.16)'/%3E%3Ctext x='48' y='350' fill='white' font-family='sans-serif' font-size='28' font-weight='600'%3Emrcap-ui Media Preview%3C/text%3E%3C/svg%3E"
                        alt="mrcap-ui 媒体预览示例"
                        className="w-full rounded-[var(--radius-md)] object-cover"
                        style={{ aspectRatio: '4 / 3' }}
                      />
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'layout-nav' && (
                <div className="space-y-4">
                  <StoryBlock
                    titleZh="页面标题、详情顶栏与滚动区"
                    titleEn="PageHeader · DetailHeader · WorkspaceSubtoolbar · ScrollArea"
                    hint={`useSurfaceTheme 实时采样：${surfaceTheme?.mode ?? 'light'} · ${surfaceTheme?.accent ?? ''}`}
                    exportName="PageHeader, DetailHeader, WorkspaceSubtoolbar, ScrollArea, useSurfaceTheme"
                  >
                    <div className="space-y-4">
                      <PageHeader
                        title="文档与资产"
                        actions={<ActionButton size="sm" variant="default" tone="accent">新建</ActionButton>}
                      />
                      <DetailHeader backLabel="返回列表" onBack={() => toast('返回列表', 'info')} alignReading={false} />
                      <WorkspaceSubtoolbar
                        leading={<span className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>工作区子工具栏</span>}
                        trailing={<ActionButton size="sm" variant="plain" tone="accent"><Check size={14} />完成</ActionButton>}
                      />
                      <ScrollArea className="h-32 rounded-[var(--radius-md)] border p-3" style={{ borderColor: 'var(--border-subtle)' }}>
                        <div className="space-y-2 text-[length:var(--type-caption)]" style={{ color: 'var(--text-secondary)' }}>
                          {Array.from({ length: 10 }).map((_, idx) => (
                            <p key={idx}>第 {idx + 1} 行 · ScrollArea 隐形滚动条基线</p>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  </StoryBlock>
                  <StoryBlock titleZh="分栏拖拽手柄" titleEn="ResizeHandle" exportName="ResizeHandle">
                    <div
                      className="flex h-28 overflow-hidden rounded-[var(--radius-md)] border"
                      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
                    >
                      <div className="flex shrink-0 items-center justify-center text-[length:var(--type-caption)]" style={{ width: splitLeftPx, color: 'var(--text-secondary)' }}>
                        左栏 {splitLeftPx}px
                      </div>
                      <ResizeHandle
                        onResize={(delta) => setSplitLeftPx((w) => Math.max(120, Math.min(380, w + delta)))}
                      />
                      <div className="flex min-w-0 flex-1 items-center justify-center text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
                        右栏自适应
                      </div>
                    </div>
                  </StoryBlock>
                </div>
              )}

              {group === 'mobile' && <MobileShowcaseView />}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
