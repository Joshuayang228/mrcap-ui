import type { FoundationGroupId } from './ui-component-registry'

// 一个样张可组合多个导出。纯数据可供目录和测试共用，渲染函数与交互状态只留在展厅。
export const FOUNDATION_STORIES = [
  { key: 'actions', group: 'buttons', title: '文字动作按钮', exports: ['ActionButton'] },
  { key: 'buttons', group: 'buttons', title: '基础按钮与图标按钮', exports: ['Button', 'IconButton'] },
  { key: 'fields', group: 'input-form', title: '表单字段与输入框', exports: ['FormField', 'TextField'] },
  { key: 'choices', group: 'input-form', title: '复选框、开关、单选组与滑块', exports: ['CheckboxField', 'Switch', 'RadioGroup', 'Slider'] },
  { key: 'selectors', group: 'selection', title: '下拉、可搜索选择、日期与整点时间', exports: ['SelectField', 'Combobox', 'DateField', 'TimeSelect'] },
  { key: 'tabs', group: 'selection', title: '标签切换与分段选择', exports: ['TabStrip', 'SegmentedControl', 'ThemePicker'] },
  { key: 'dialogs', group: 'overlay', title: '模态框、抽屉与命令面板', exports: ['ModalShell', 'ConfirmDialog', 'Drawer', 'CommandPalette', 'Tooltip', 'PopoverSurface'] },
  { key: 'menus', group: 'overlay', title: '下拉菜单与右键菜单', exports: ['DropdownMenu', 'ContextMenu'] },
  { key: 'confirmation', group: 'overlay', title: '折叠披露与应用内确认', exports: ['Disclosure', 'ConfirmPanel'] },
  { key: 'labels', group: 'badge-tag', title: '徽标与可移除标签', exports: ['Badge', 'Tag'] },
  { key: 'avatars', group: 'badge-tag', title: '语义头像', exports: ['Avatar'] },
  { key: 'notifications', group: 'state-feedback', title: '行内提示与全局 Toast', exports: ['InlineNotice', 'ToastProvider', 'useToast'] },
  { key: 'states', group: 'state-feedback', title: '空态与错误态', exports: ['EmptyState', 'ErrorState', 'ErrorBoundary'] },
  { key: 'loading', group: 'loading-progress', title: '加载指示器、进度条与骨架屏', exports: ['Spinner', 'Progress', 'Skeleton'] },
  { key: 'metrics', group: 'cards-media', title: '指标条与轻量数据表格', exports: ['MetricStrip', 'DataTable'] },
  { key: 'media', group: 'cards-media', title: '可放大图片与全屏预览', exports: ['ImagePreviewImage', 'ImageViewer', 'SurfaceCard', 'MediaGalleryCard'] },
  { key: 'headers', group: 'layout-nav', title: '页面标题、详情顶栏与滚动区', exports: ['PageHeader', 'DetailHeader', 'WorkspaceSubtoolbar', 'ScrollArea', 'useSurfaceTheme', 'Divider'] },
  { key: 'split', group: 'layout-nav', title: '分栏拖拽手柄', exports: ['ResizeHandle'] },
  { key: 'tools', group: 'layout-nav', title: '工作区快捷菜单', exports: ['WorkspaceToolMenu', 'PopoverSurface'] },
  { key: 'mobile', group: 'mobile', title: '移动端设计规范', exports: ['MobileTopBar', 'BottomTabBar', 'ListGroup', 'ListCell', 'ActionSheet', 'FloatingActionButton'] },
] as const satisfies readonly {
  key: string
  group: FoundationGroupId
  title: string
  exports: readonly string[]
}[]

export type FoundationStory = typeof FOUNDATION_STORIES[number]
