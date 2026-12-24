/**
 * mrcap-ui 基础组件资产注册表（单一事实源）。
 *
 * 背景：Playground 展厅、AI Skill 与文档都需要知道当前包正式提供哪些 Foundation 组件。
 * 设计意图：用统一结构登记基础组件，展厅分组与统计只从这里派生。
 * 关键约束：中文主名 `labelZh` 与英文辅助名 `labelEn` 结构化分离；新增组件必须同步登记。
 */

export type FoundationGroupId =
  | 'buttons'
  | 'input-form'
  | 'selection'
  | 'overlay'
  | 'badge-tag'
  | 'state-feedback'
  | 'loading-progress'
  | 'cards-media'
  | 'layout-nav'
  | 'mobile'

export interface FoundationGroupDefinition {
  id: FoundationGroupId
  labelZh: string
  descriptionZh: string
}

export interface FoundationComponentRecord {
  key: string
  exportName: string
  labelZh: string
  labelEn: string
  group: FoundationGroupId
  descriptionZh: string
}

export const FOUNDATION_GROUPS: readonly FoundationGroupDefinition[] = [
  { id: 'buttons', labelZh: '按钮', descriptionZh: '主要、次要、图标与轻文字动作按钮' },
  { id: 'input-form', labelZh: '输入与表单', descriptionZh: '文本框、表单字段、复选框与开关' },
  { id: 'selection', labelZh: '选择与切换', descriptionZh: '下拉选择、日期、整点时间、标签与分段切换' },
  { id: 'overlay', labelZh: '浮层与确认', descriptionZh: '模态弹窗、确认面板、弹出层、提示浮层与折叠' },
  { id: 'badge-tag', labelZh: '徽标与标签', descriptionZh: '状态徽标与可移除分类芯片' },
  { id: 'state-feedback', labelZh: '状态与反馈', descriptionZh: '空态、错误态、行内提示、全局 Toast 与错误边界' },
  { id: 'loading-progress', labelZh: '加载与进度', descriptionZh: '加载指示器、骨架屏与任务进度条' },
  { id: 'cards-media', labelZh: '卡片与媒体', descriptionZh: '语义卡片、画廊卡片、指标条与图片放大预览' },
  { id: 'layout-nav', labelZh: '布局与工具栏', descriptionZh: '页面标题、详情顶栏、滚动区、分隔线与工作区工具栏' },
  { id: 'mobile', labelZh: '移动端', descriptionZh: '手机顶栏、底部导航、操作菜单、分组列表与悬浮按钮（自动避让安全区）' },
] as const

const assets = [
  // 按钮
  { key: 'action-button', exportName: 'ActionButton', labelZh: '文字动作按钮', labelEn: 'ActionButton', group: 'buttons', descriptionZh: '支持 default / plain / solid 与 accent / neutral / danger 的统一语义动作按钮。' },
  { key: 'button', exportName: 'Button', labelZh: '基础按钮', labelEn: 'Button', group: 'buttons', descriptionZh: '通用按钮原语，复用统一圆角、焦点环与禁用态契约。' },
  { key: 'icon-button', exportName: 'IconButton', labelZh: '图标按钮', labelEn: 'IconButton', group: 'buttons', descriptionZh: '固定命中槽位的图标按钮，hover/active 不改变尺寸。' },

  // 输入与表单
  { key: 'text-field', exportName: 'TextField', labelZh: '输入框', labelEn: 'TextField', group: 'input-form', descriptionZh: '2.0 默认 outlined 成品框，支持前置/后置图标、多行与 embedded 嵌入态。' },
  { key: 'form-field', exportName: 'FormField', labelZh: '表单字段', labelEn: 'FormField', group: 'input-form', descriptionZh: '统一包装 label、必填星标、辅助说明与错误提示，自动关联 aria-describedby。' },
  { key: 'checkbox-field', exportName: 'CheckboxField', labelZh: '复选框', labelEn: 'CheckboxField', group: 'input-form', descriptionZh: '主题化复选框，支持直接传 label 成组。' },
  { key: 'switch', exportName: 'Switch', labelZh: '开关', labelEn: 'Switch', group: 'input-form', descriptionZh: '具备 role="switch" 语义的即时启停开关。' },
  { key: 'radio-group', exportName: 'RadioGroup', labelZh: '单选组', labelEn: 'RadioGroup', group: 'input-form', descriptionZh: '支持紧凑行内态与卡片选择态的互斥单选组。' },
  { key: 'slider', exportName: 'Slider', labelZh: '滑块', labelEn: 'Slider', group: 'input-form', descriptionZh: '带等宽数值读数与单位的主题化连续滑块。' },

  // 选择与切换
  { key: 'select-field', exportName: 'SelectField', labelZh: '下拉选择', labelEn: 'SelectField', group: 'selection', descriptionZh: '可见 combobox 触发器 + Portal 主题化浮层 + sr-only 真 select。' },
  { key: 'combobox', exportName: 'Combobox', labelZh: '可搜索选择', labelEn: 'Combobox', group: 'selection', descriptionZh: '支持关键词实时过滤与键盘上下/回车选定的 Portal 下拉框。' },
  { key: 'date-field', exportName: 'DateField', labelZh: '日期选择', labelEn: 'DateField', group: 'selection', descriptionZh: '主题化日期选择器，替代原生 type="date"。' },
  { key: 'time-select', exportName: 'TimeSelect', labelZh: '整点时间', labelEn: 'TimeSelect', group: 'selection', descriptionZh: '按整点/时间槽选择的轻量时间选择器。' },
  { key: 'tab-strip', exportName: 'TabStrip', labelZh: '标签切换', labelEn: 'TabStrip', group: 'selection', descriptionZh: '支持下划线与 surface 两种视觉形态的标签切换条。' },
  { key: 'segmented-control', exportName: 'SegmentedControl', labelZh: '分段选择', labelEn: 'SegmentedControl', group: 'selection', descriptionZh: '胶囊式分段选择器，兼顾桌面紧凑态与移动端触控热区。' },
  { key: 'theme-picker', exportName: 'ThemePicker', labelZh: '主题选择', labelEn: 'ThemePicker', group: 'selection', descriptionZh: '按容器宽度换列的主题卡，支持紧凑模式和选中标记。' },

  // 浮层与确认
  { key: 'modal-shell', exportName: 'ModalShell', labelZh: '对话框', labelEn: 'ModalShell', group: 'overlay', descriptionZh: 'Portal 模态容器（含 ConfirmDialog），支持 Esc、遮罩关闭控制与移动端安全区。' },
  { key: 'drawer', exportName: 'Drawer', labelZh: '抽屉与底部弹层', labelEn: 'Drawer', group: 'overlay', descriptionZh: '支持右侧/左侧抽屉与移动端底部 BottomSheet，自动避让安全区。' },
  { key: 'confirm-panel', exportName: 'ConfirmPanel', labelZh: '应用内确认面板', labelEn: 'ConfirmPanel', group: 'overlay', descriptionZh: '可内嵌于页面或弹窗的高风险二次确认面板。' },
  { key: 'popover-surface', exportName: 'PopoverSurface', labelZh: '弹出层', labelEn: 'PopoverSurface', group: 'overlay', descriptionZh: '使用 --dropdown-bg 与 --z-popover 的统一弹出层表面。' },
  { key: 'dropdown-menu', exportName: 'DropdownMenu', labelZh: '下拉菜单', labelEn: 'DropdownMenu', group: 'overlay', descriptionZh: '圆角内缩 2.0 菜单项、支持快捷键与危险项的 Portal 下拉菜单。' },
  { key: 'context-menu', exportName: 'ContextMenu', labelZh: '右键菜单', labelEn: 'ContextMenu', group: 'overlay', descriptionZh: '右键触发、自动防视口溢出的 Portal 上下文菜单。' },
  { key: 'command-palette', exportName: 'CommandPalette', labelZh: '命令面板', labelEn: 'CommandPalette', group: 'overlay', descriptionZh: '⌘K 全局搜索与快捷动作执行面板，支持中文 IME 保护。' },
  { key: 'tooltip', exportName: 'Tooltip', labelZh: '提示浮层', labelEn: 'Tooltip', group: 'overlay', descriptionZh: '纯信息提示浮层（含 Kbd 快捷键胶囊），不承载交互操作。' },
  { key: 'disclosure', exportName: 'Disclosure', labelZh: '折叠展开', labelEn: 'Disclosure', group: 'overlay', descriptionZh: '带平滑动效的可折叠信息区块。' },

  // 徽标与标签
  { key: 'badge', exportName: 'Badge', labelZh: '徽标', labelEn: 'Badge', group: 'badge-tag', descriptionZh: '支持 5 种语义色的紧凑状态徽标。' },
  { key: 'tag', exportName: 'Tag', labelZh: '标签', labelEn: 'Tag', group: 'badge-tag', descriptionZh: '语义分类标签与可移除芯片。' },
  { key: 'avatar', exportName: 'Avatar', labelZh: '头像', labelEn: 'Avatar', group: 'badge-tag', descriptionZh: '图片失败自动回退首字的语义头像，支持 5 档尺寸与在线状态点。' },

  // 状态与反馈
  { key: 'empty-state', exportName: 'EmptyState', labelZh: '空态', labelEn: 'EmptyState', group: 'state-feedback', descriptionZh: '全宽贴顶基线的空状态展示组件。' },
  { key: 'error-state', exportName: 'ErrorState', labelZh: '错误态', labelEn: 'ErrorState', group: 'state-feedback', descriptionZh: '带可读说明与恢复动作的错误状态卡。' },
  { key: 'inline-notice', exportName: 'InlineNotice', labelZh: '行内提示条', labelEn: 'InlineNotice', group: 'state-feedback', descriptionZh: '嵌入内容流的信息/成功/警告/错误提示条。' },
  { key: 'toast', exportName: 'ToastProvider', labelZh: '全局提示条', labelEn: 'Toast', group: 'state-feedback', descriptionZh: '按字数自适应停留时长、hover 暂停倒计时、四态语义色的全局 Toast 体系。' },
  { key: 'error-boundary', exportName: 'ErrorBoundary', labelZh: '错误边界', labelEn: 'ErrorBoundary', group: 'state-feedback', descriptionZh: '防止子树异常白屏的根级渲染错误兜底容器。' },

  // 加载与进度
  { key: 'spinner', exportName: 'Spinner', labelZh: '加载指示器', labelEn: 'Spinner', group: 'loading-progress', descriptionZh: '三档尺寸加载指示器，尊重减少动效偏好。' },
  { key: 'skeleton', exportName: 'Skeleton', labelZh: '骨架屏', labelEn: 'Skeleton', group: 'loading-progress', descriptionZh: '文本/块/圆形占位骨架屏，自适应四套主题。' },
  { key: 'progress', exportName: 'Progress', labelZh: '进度条', labelEn: 'Progress', group: 'loading-progress', descriptionZh: '确定态与不确定态进度条，带标准 progressbar 语义。' },

  // 卡片与媒体
  { key: 'surface-card', exportName: 'SurfaceCard', labelZh: '卡片', labelEn: 'SurfaceCard', group: 'cards-media', descriptionZh: '使用 --card-bg 与 --radius-card 的语义容器卡。' },
  { key: 'data-table', exportName: 'DataTable', labelZh: '数据表格', labelEn: 'DataTable', group: 'cards-media', descriptionZh: '遵循单层白卡、表头不折行、无竖线网格的轻量表格。' },
  { key: 'media-gallery-card', exportName: 'MediaGalleryCard', labelZh: '媒体画廊卡片', labelEn: 'MediaGalleryCard', group: 'cards-media', descriptionZh: '统一图文画廊展示卡，配合 MEDIA_FRAME_PRESETS 使用。' },
  { key: 'metric-strip', exportName: 'MetricStrip', labelZh: '指标条', labelEn: 'MetricStrip', group: 'cards-media', descriptionZh: '紧凑横向关键指标摘要条。' },
  { key: 'image-viewer', exportName: 'ImageViewer', labelZh: '图片预览器', labelEn: 'ImageViewer', group: 'cards-media', descriptionZh: '支持缩放与键盘关闭的全屏图片查看器。' },
  { key: 'image-preview-image', exportName: 'ImagePreviewImage', labelZh: '可放大图片', labelEn: 'ImagePreviewImage', group: 'cards-media', descriptionZh: '点击即可拉起 ImageViewer 的受控图片组件。' },

  // 布局与工具栏
  { key: 'page-header', exportName: 'PageHeader', labelZh: '页面标题', labelEn: 'PageHeader', group: 'layout-nav', descriptionZh: '统一页面标题、说明与右侧操作槽。' },
  { key: 'detail-header', exportName: 'DetailHeader', labelZh: '详情顶栏', labelEn: 'DetailHeader', group: 'layout-nav', descriptionZh: '与正文左边界对齐的详情页返回顶栏。' },
  { key: 'scroll-area', exportName: 'ScrollArea', labelZh: '滚动区域', labelEn: 'ScrollArea', group: 'layout-nav', descriptionZh: '复用 6px 悬停隐形滚动条与稳定槽位基线的滚动容器。' },
  { key: 'divider', exportName: 'Divider', labelZh: '分隔线', labelEn: 'Divider', group: 'layout-nav', descriptionZh: '消费 --border-subtle 的水平/垂直分隔线。' },
  { key: 'resize-handle', exportName: 'ResizeHandle', labelZh: '分栏拖拽', labelEn: 'ResizeHandle', group: 'layout-nav', descriptionZh: '隐形细热区、支持指针捕获的水平/垂直分栏拖拽手柄。' },
  { key: 'workspace-subtoolbar', exportName: 'WorkspaceSubtoolbar', labelZh: '工作区子工具栏', labelEn: 'WorkspaceSubtoolbar', group: 'layout-nav', descriptionZh: '44px 固定高度的轻量二级工具栏。' },
  { key: 'workspace-tool-menu', exportName: 'WorkspaceToolMenu', labelZh: '工作区工具菜单', labelEn: 'WorkspaceToolMenu', group: 'layout-nav', descriptionZh: '基于 PopoverSurface 的统一工作区下拉动作菜单。' },
  { key: 'use-surface-theme', exportName: 'useSurfaceTheme', labelZh: '表面主题钩子', labelEn: 'useSurfaceTheme', group: 'layout-nav', descriptionZh: '响应式读取当前根节点语义主题与明暗状态的 Hook。' },

  // 移动端套件
  { key: 'mobile-top-bar', exportName: 'MobileTopBar', labelZh: '手机顶部栏', labelEn: 'MobileTopBar', group: 'mobile', descriptionZh: '自动避让 safe-area-inset-top 的 52px 移动端顶部导航栏。' },
  { key: 'bottom-tab-bar', exportName: 'BottomTabBar', labelZh: '底部导航栏', labelEn: 'BottomTabBar', group: 'mobile', descriptionZh: '自动避让 safe-area-inset-bottom 的移动端底部 Tab 栏，支持红点与数字徽标。' },
  { key: 'action-sheet', exportName: 'ActionSheet', labelZh: '底部操作菜单', labelEn: 'ActionSheet', group: 'mobile', descriptionZh: '移动端原生感底部动作列表，含危险红项与独立取消按钮。' },
  { key: 'list-cell', exportName: 'ListCell', labelZh: '移动分组列表', labelEn: 'ListGroup / ListCell', group: 'mobile', descriptionZh: '48px 舒适触控行高的单层白卡分组列表行，适合设置与个人中心。' },
  { key: 'fab', exportName: 'FloatingActionButton', labelZh: '悬浮主按钮', labelEn: 'FloatingActionButton', group: 'mobile', descriptionZh: '52px 拇指热区悬浮操作按钮，支持纯图标与扩展胶囊形态并自动避让底栏。' },
] as const satisfies readonly FoundationComponentRecord[]

export type ComponentMaturity = 'experimental' | 'preview' | 'stable' | 'deprecated'
export type ComponentEvidenceTier = 'stable' | 'needs-consumer' | 'needs-local' | 'unverified'
export interface ComponentReview {
  maturity: ComponentMaturity
  unit: boolean
  browser?: string
  fixture?: string
  consumer?: string
}

export interface ComponentRegistrySummary {
  total: number
  byMaturity: Record<ComponentMaturity, number>
  byEvidence: {
    unit: number
    browser: number
    fixture: number
    consumer: number
    none: number
  }
  byTier: Record<ComponentEvidenceTier, number>
  tiers: Record<ComponentEvidenceTier, string[]>
}

type AssetName = typeof assets[number]['exportName']

// 仅登记有可追溯证据的检查。单项测试通过不自动晋级，稳定版还需要消费项目记录。
const unitCoverage: ReadonlySet<AssetName> = new Set([
  'ThemePicker',
  'ActionButton', 'Switch', 'SelectField', 'FormField', 'ToastProvider', 'ModalShell', 'Spinner', 'Skeleton',
  'Progress', 'Tag', 'Divider', 'ScrollArea', 'PageHeader', 'ErrorBoundary', 'TextField',
  'CheckboxField', 'Badge', 'DropdownMenu', 'Combobox', 'RadioGroup', 'Drawer', 'ActionSheet',
  'MobileTopBar', 'BottomTabBar', 'ListCell', 'FloatingActionButton', 'CommandPalette', 'DataTable', 'ResizeHandle',
])
// 独立打包样张能证明安装后组合可用，不能替代实际产品验收。
const fixtureCoverage: ReadonlySet<AssetName> = new Set([
  'ActionButton', 'Drawer', 'EmptyState', 'ErrorState', 'FormField', 'InlineNotice', 'ListCell',
  'CommandPalette', 'ResizeHandle', 'DataTable', 'ToastProvider',
  'BottomTabBar', 'MobileTopBar', 'SegmentedControl', 'SelectField', 'Skeleton', 'Switch', 'TextField',
])
// 对应 docs/quality.md 中的独立产品源码与安装包快照。逐项人工晋级，不从使用次数推断稳定性。
const settingsReview = 'SceneSpeak 64ee6e7 设置页'
const settingsThemeReview = 'SceneSpeak 32397da 设置页'
const reviews: Partial<Record<AssetName, Partial<Omit<ComponentReview, 'unit'>>>> = {
  ThemePicker: {
    maturity: 'stable',
    browser: '按容器宽度换列、标题顶对齐、回车与点击切换、触屏高度',
    consumer: settingsThemeReview + ' · Enter 选曜石、点击瓷青、唯一按下态与触屏高度',
  },
  ResizeHandle: { browser: '左右键调整、Shift 微调与最小宽度' },
  ToastProvider: { browser: '键盘激活通知操作并打开对应书目' },
  DataTable: { browser: '回车触发行操作，行内编辑保留当前选择' },
  CommandPalette: { browser: '方向键选择、搜索与回车执行' },
  ActionButton: { maturity: 'stable', browser: '取消与保存，375px 和 1280px', consumer: settingsReview + ' · 取消还原、保存后刷新' },
  SelectField: { maturity: 'stable', browser: '方向键与回车选择，375px 热区', consumer: settingsReview + ' · 学习语种切换与回读' },
  ModalShell: { maturity: 'stable', consumer: settingsReview + ' · 逐层退出并恢复入口焦点', browser: '打开、Tab、嵌套弹层逐层关闭与焦点恢复' },
  PopoverSurface: { browser: '模态框内 Portal 命中与 Esc 独立关闭' },
  WorkspaceToolMenu: { browser: '展开后聚焦首项，Esc 归还焦点' },
  MediaGalleryCard: { browser: '画廊卡片内触发图片预览' },
  ImagePreviewImage: { browser: '点击预览图片' },
  ImageViewer: { browser: '打开图片预览与 Esc 关闭' },
  Drawer: { browser: '三档高度、取消、确认及焦点恢复' },
  ActionSheet: { browser: '操作项与独立取消的高度' },
  TextField: { maturity: 'stable', consumer: settingsReview + ' · 模型名称编辑、取消与回读', browser: '375px 输入字号与高度' },
  SegmentedControl: { browser: '375px 触控高度' },
  Combobox: { browser: '375px 触发器高度' },
  DateField: { browser: '375px 输入区域高度' },
  Switch: { maturity: 'stable', consumer: settingsReview + ' · 推荐理由开关和首页联动', browser: '375px 独立开关与列表热区' },
  MobileTopBar: { browser: '双宽度、三档字号下返回与更多热区' },
  BottomTabBar: { browser: '双宽度、三档字号下导航项高度' },
  ListCell: { browser: '双宽度、三档字号下单行与双行高度' },
  FloatingActionButton: { browser: '双宽度、三档字号下按钮尺寸' },
}

export const MRCAP_UI_COMPONENTS: readonly (FoundationComponentRecord & { review: ComponentReview })[] =
  assets.map(asset => ({
    ...asset,
    review: {
      maturity: 'preview',
      unit: unitCoverage.has(asset.exportName),
      fixture: fixtureCoverage.has(asset.exportName) ? '阅读清单' : undefined,
      ...reviews[asset.exportName],
    },
  }))

export function getComponentsByGroup(groupId: FoundationGroupId) {
  return MRCAP_UI_COMPONENTS.filter((item) => item.group === groupId)
}

/**
 * 计算单个组件的证据缺口分层。
 *
 * 背景：55 项注册资产处于不同验收阶段，仅看 stable/preview 二分无法直接指导下一轮补证优先级。
 * 设计意图：按 docs/quality.md 晋级门槛拆为四层——已稳定、待补真实产品（单测+浏览器已齐）、待补本地证据、四项均未登记。
 * 关键约束：不自动晋级 maturity；即使已补齐全部证据，未显式标为 stable 也不会归入 stable 层。
 */
export function getComponentEvidenceTier(review: ComponentReview): ComponentEvidenceTier {
  if (review.maturity === 'stable') return 'stable'
  const hasBrowser = Boolean(review.browser?.trim())
  const hasFixture = Boolean(review.fixture?.trim())
  const hasConsumer = Boolean(review.consumer?.trim())
  if (review.unit && hasBrowser) return 'needs-consumer'
  if (review.unit || hasBrowser || hasFixture || hasConsumer) return 'needs-local'
  return 'unverified'
}

/**
 * 汇总组件注册表的成熟度、四类证据覆盖与缺证分层统计。
 *
 * 背景：产品能力矩阵、质量文档与回归测试需要共享同一份统计口令，避免手工计数漂移。
 * 设计意图：纯函数实时派生统计和每层组件列表，保持注册表作为单一事实源。
 * 关键约束：仅统计传入注册表条目，不推断未登记测试或未验证的外部导入为稳定。
 */
export function getComponentRegistrySummary(
  components: readonly (FoundationComponentRecord & { review: ComponentReview })[] = MRCAP_UI_COMPONENTS,
): ComponentRegistrySummary {
  const byMaturity: Record<ComponentMaturity, number> = {
    experimental: 0,
    preview: 0,
    stable: 0,
    deprecated: 0,
  }
  const byEvidence = { unit: 0, browser: 0, fixture: 0, consumer: 0, none: 0 }
  const tiers: Record<ComponentEvidenceTier, string[]> = {
    stable: [],
    'needs-consumer': [],
    'needs-local': [],
    unverified: [],
  }

  for (const item of components) {
    const { review } = item
    byMaturity[review.maturity] += 1
    const hasBrowser = Boolean(review.browser?.trim())
    const hasFixture = Boolean(review.fixture?.trim())
    const hasConsumer = Boolean(review.consumer?.trim())
    if (review.unit) byEvidence.unit += 1
    if (hasBrowser) byEvidence.browser += 1
    if (hasFixture) byEvidence.fixture += 1
    if (hasConsumer) byEvidence.consumer += 1
    if (!review.unit && !hasBrowser && !hasFixture && !hasConsumer) byEvidence.none += 1

    const tier = getComponentEvidenceTier(review)
    tiers[tier].push(item.exportName)
  }

  return {
    total: components.length,
    byMaturity,
    byEvidence,
    byTier: {
      stable: tiers.stable.length,
      'needs-consumer': tiers['needs-consumer'].length,
      'needs-local': tiers['needs-local'].length,
      unverified: tiers.unverified.length,
    },
    tiers,
  }
}
