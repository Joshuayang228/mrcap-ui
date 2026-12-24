import * as react from 'react';
import react__default, { ButtonHTMLAttributes, ReactNode, InputHTMLAttributes, CSSProperties, MouseEventHandler, MouseEvent, RefObject, KeyboardEvent, HTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

type ActionButtonTone = 'accent' | 'neutral' | 'danger';
type ActionButtonVariant = 'default' | 'plain' | 'solid';
type ActionButtonSize = 'sm' | 'md' | 'lg' | 'xl';
interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    tone?: ActionButtonTone;
    size?: ActionButtonSize;
    variant?: ActionButtonVariant;
    padding?: 'default' | 'none';
    busy?: boolean;
    busyLabel?: string;
}
/**
 * 统一语义动作按钮（ActionButton · 2.0 成品默认态）。
 *
 * 背景：此前 ActionButton 与 Button 形成双轨，且默认锁死在 28px/11px 极小工具栏尺寸，带图标时也未内置间距。
 * 设计意图：收口 solid / default / plain 三种表面、accent / neutral / danger 三种语义与 busy 防抖动状态；
 *           默认使用标准 `md`（min-h-8 + --type-caption + gap-1.5），紧凑工具栏显式传 `size="sm"`。
 * 关键约束：busy 时保留原文宽度不引发周围元素跳动；hover/focus/disabled 不改变外部盒模型。
 */
declare const ActionButton: react.ForwardRefExoticComponent<ActionButtonProps & react.RefAttributes<HTMLButtonElement>>;

interface ActionSheetAction {
    id: string;
    label: string;
    description?: string;
    icon?: ReactNode;
    tone?: 'default' | 'danger';
    disabled?: boolean;
    onSelect: () => void;
}
interface ActionSheetProps {
    open: boolean;
    onClose: () => void;
    title?: ReactNode;
    description?: ReactNode;
    actions: readonly ActionSheetAction[];
    cancelLabel?: string;
    /** 仅在父级 `relative` 容器内渲染，适合手机预览框等局部画布 */
    contained?: boolean;
}
/**
 * 移动端底部操作菜单（ActionSheet · 2.0 · iOS 悬浮双卡风格）。
 *
 * 背景：避免把 ActionSheet 套在大白 Drawer 壳里造成“壳套壳”的厚重感。
 * 设计意图：底部直接浮出两张独立圆角白卡（上方操作组 + 标准组间隙 + 独立取消按钮），
 *           默认纯文字居中、行间内缩分割线、危险项红字区分，自动避让底部安全区。
 */
declare function ActionSheet({ open, onClose, title, description, actions, cancelLabel, contained, }: ActionSheetProps): react.JSX.Element | null;

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type AvatarStatus = 'online' | 'busy' | 'offline';
interface AvatarProps {
    src?: string | null;
    name: string;
    size?: AvatarSize;
    status?: AvatarStatus;
    className?: string;
}
/**
 * 统一头像组件（Avatar · 2.0）。
 * 图片加载失败或未传 `src` 时自动回退为语义强调浅底首字头像，可选在线状态点。
 */
declare function Avatar({ src, name, size, status, className }: AvatarProps): react.JSX.Element;

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
interface BadgeProps {
    children: ReactNode;
    tone?: BadgeTone;
    className?: string;
}
/**
 * 紧凑状态徽标（Badge · 2.0）。
 * 支持全部 5 种语义色并跟随全局 `--type-meta` 字号缩放。
 */
declare function Badge({ children, tone, className }: BadgeProps): react.JSX.Element;

interface BottomTabItem {
    id: string;
    label: string;
    icon: ReactNode;
    badge?: number | boolean;
    disabled?: boolean;
}
interface BottomTabBarProps {
    items: readonly BottomTabItem[];
    activeId: string;
    onSelect: (id: string) => void;
    ariaLabel?: string;
    /** 是否使用 fixed 贴底（默认 sticky，方便在局部手机画布或整页视口均能自适应） */
    fixed?: boolean;
    className?: string;
}
/**
 * 移动端底部导航栏（BottomTabBar · 2.0）。
 * 自动避让 `env(safe-area-inset-bottom)`，每个导航项具备 ≥56px 触控高度与可选未读小红点/计数徽标。
 */
declare function BottomTabBar({ items, activeId, onSelect, ariaLabel, fixed, className, }: BottomTabBarProps): react.JSX.Element;

type ButtonTone = ActionButtonTone;
type ButtonProps = ActionButtonProps;
/**
 * 通用按钮（Button）：统一收口至 ActionButton 同一 2.0 实现，消除历史双轨样式漂移。
 */
declare const Button: react.ForwardRefExoticComponent<ActionButtonProps & react.RefAttributes<HTMLButtonElement>>;

interface CheckboxFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
    /** 可选标签文案；传入时自动渲染整行可点击对齐标签，不传时保持独立复选框 */
    label?: ReactNode;
    wrapperClassName?: string;
}
/**
 * 统一主题化复选框（CheckboxField · 2.0）。
 * 保留原生 `<input type="checkbox">` 的键盘与表单语义；支持直接传 `label` 省去外部重复包裹。
 */
declare const CheckboxField: react.ForwardRefExoticComponent<CheckboxFieldProps & react.RefAttributes<HTMLInputElement>>;

interface ComboboxOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}
interface ComboboxProps {
    options: readonly ComboboxOption[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    disabled?: boolean;
    ariaLabel?: string;
    className?: string;
}
/**
 * 可搜索下拉选择框（Combobox · 2.0）。
 * 适用于选项超过 8 项需要实时搜索过滤的场景，使用 Portal 挂载到 `--z-overlay-select`，支持键盘上下与回车选定。
 */
declare function Combobox({ options, value, onChange, placeholder, searchPlaceholder, emptyText, disabled, ariaLabel, className, }: ComboboxProps): react.JSX.Element;

interface CommandPaletteItem {
    id: string;
    label: string;
    group?: string;
    description?: string;
    icon?: ReactNode;
    shortcut?: string;
    keywords?: string[];
    onSelect: () => void;
}
interface CommandPaletteProps {
    open: boolean;
    onClose: () => void;
    items: readonly CommandPaletteItem[];
    placeholder?: string;
    emptyText?: string;
    ariaLabel?: string;
}
/**
 * 全局命令面板（CommandPalette · ⌘K）。
 * 复用 ModalShell 层级与 Esc 关闭行为，支持关键词模糊过滤、上下方向键导航与回车执行（带中文 IME 保护）。
 */
declare function CommandPalette({ open, onClose, items, placeholder, emptyText, ariaLabel, }: CommandPaletteProps): react.JSX.Element;

interface ConfirmPanelProps {
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    busy?: boolean;
    icon?: ReactNode;
    onConfirm: () => void;
    onCancel: () => void;
}
/**
 * Background: product actions such as deleting a life asset or forcing a summon need an in-app decision surface.
 * Intent: keep confirmation inside the themed shell so keyboard focus, copy, and pending state match Foundation controls.
 * Constraint: the panel must not call browser dialogs or change layout when pending; both action slots remain reserved.
 */
declare function ConfirmPanel({ title, description, confirmLabel, cancelLabel, busy, icon, onConfirm, onCancel }: ConfirmPanelProps): react.JSX.Element;

interface DropdownMenuItem {
    id: string;
    label: string;
    icon?: ReactNode;
    shortcut?: string;
    tone?: 'default' | 'danger';
    disabled?: boolean;
    dividerBefore?: boolean;
    onSelect: () => void;
}
interface DropdownMenuProps {
    trigger: ReactNode;
    items: readonly DropdownMenuItem[];
    align?: 'start' | 'end';
    width?: number;
    className?: string;
}
/**
 * 统一 2.0 下拉菜单（DropdownMenu）。
 *
 * 背景：业务页经常手写 `absolute` 菜单导致被 `overflow-hidden` 裁切或贴边溢出。
 * 设计意图：经 Portal 挂载到 `--z-popover`，使用 2.0 圆角内缩菜单项（`p-1` + `rounded-md`），
 *           自动按视口边界翻转并支持点击外部与 Escape 关闭。
 */
declare function DropdownMenu({ trigger, items, align, width, className, }: DropdownMenuProps): react.JSX.Element;

interface ContextMenuProps {
    items: readonly DropdownMenuItem[];
    children: ReactNode;
    width?: number;
    className?: string;
}
/**
 * 统一 2.0 右键菜单（ContextMenu）。
 * 右键触发后经 Portal 挂载到 `--z-popover`，自动避开视口右/底边缘防截断。
 */
declare function ContextMenu({ items, children, width, className, }: ContextMenuProps): react.JSX.Element;

interface DataTableColumn<T> {
    key: string;
    header: ReactNode;
    align?: 'left' | 'right' | 'center';
    width?: string | number;
    render: (row: T, index: number) => ReactNode;
}
interface DataTableProps<T> {
    columns: readonly DataTableColumn<T>[];
    data: readonly T[];
    getRowKey: (row: T, index: number) => string;
    onRowClick?: (row: T, index: number) => void;
    emptyTitle?: string;
    emptyDescription?: string;
    compact?: boolean;
    className?: string;
}
/**
 * 统一轻量数据表格（DataTable · 2.0）。
 * 遵循单层白卡 + 轻横线、表头 `whitespace-nowrap` 防竖排折行、无多余竖线网格原则。
 */
declare function DataTable<T>({ columns, data, getRowKey, onRowClick, emptyTitle, emptyDescription, compact, className, }: DataTableProps<T>): react.JSX.Element;

/**
 * Foundation 主题化日期选择控件（DateField）。
 *
 * 背景：原生 `<input type="date">` 在 Windows Chromium 下呈生硬系统样式且弹窗不跟随瓷青/曜石等主题，
 *       此前 5 处 Debug 过滤栏各自套用 `<TextField type="date" />`。
 * 设计意图：保留真实文本 `<input>`（兼容键盘输入 YYYY-MM-DD、Playwright `getByRole('textbox')` / `fill` / `toHaveValue`），
 *           点击右侧日历按钮或输入框展开基于 `PopoverSurface` 的主题化月历弹层，支持翻月、选日、`今天` 与 `清除`。
 * 关键约束：受控字符串格式为 `YYYY-MM-DD` 或 `''`；手工输入非法日期时暂存输入文本但不污染日历高亮。
 */
interface ParsedIsoDate {
    year: number;
    month: number;
    day: number;
}
interface CalendarCell {
    iso: string;
    day: number;
    inMonth: boolean;
}
declare function formatIsoDate(year: number, month: number, day: number): string;
declare function parseIsoDate(value: string): ParsedIsoDate | null;
/**
 * 构建周一至周日对齐的 6×7（42 格）月历网格。
 */
declare function buildCalendarGrid(year: number, month: number): CalendarCell[];
interface DateFieldProps {
    value: string;
    onChange: (value: string) => void;
    id?: string;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    'aria-label'?: string;
}
declare const DateField: react.ForwardRefExoticComponent<DateFieldProps & react.RefAttributes<HTMLInputElement>>;

interface DetailHeaderProps {
    backLabel?: string;
    onBack: () => void;
    action?: ReactNode;
    /** 默认按共享阅读宽度居中对齐，确保返回按钮与正文卡片左边界一致 */
    alignReading?: boolean;
    className?: string;
}
/**
 * 统一详情页顶栏（Foundation 原语）。
 *
 * 背景：文化角、足迹、日记、礼物等详情页此前各自手写返回栏与右侧操作槽，
 * 多次出现「和TA聊聊」悬在宽屏中间或返回栏与正文左边界错位的问题。
 * 设计意图：收口「左侧返回 + 右侧操作」结构，默认复用 readingContentStyle() 居中对齐。
 * 关键约束：仅负责详情顶栏布局，返回逻辑与业务操作按钮由调用方注入。
 */
declare function DetailHeader({ backLabel, onBack, action, alignReading, className, }: DetailHeaderProps): react.JSX.Element;

interface DisclosureProps {
    summary: ReactNode;
    children: ReactNode;
    /** plain = 轻折叠行（用于白卡内部）；card = 带浅底边框的折叠块 */
    variant?: 'plain' | 'card';
    defaultOpen?: boolean;
    summaryRight?: ReactNode;
    className?: string;
    summaryClassName?: string;
    contentClassName?: string;
}
/**
 * 统一折叠披露原语（Foundation）。
 *
 * 背景：全仓 Debug 面板多处直接使用原生 `<details><summary>`，浏览器默认渲染粗黑实心三角 `▸`，
 * 与整站 Lucide 纤细线条语言割裂。
 * 设计意图：保留原生 `<details>` 的无障碍与键盘折叠语义，隐藏默认 marker，统一使用 Lucide `ChevronRight` 旋转箭头。
 * 关键约束：仅负责折叠呈现，不承载业务数据；`card` 态复用 `--bg-primary` 与 `--border-subtle` 融入外层白卡。
 */
declare function Disclosure({ summary, children, variant, defaultOpen, summaryRight, className, summaryClassName, contentClassName, }: DisclosureProps): react.JSX.Element;

interface DividerProps {
    orientation?: 'horizontal' | 'vertical';
    label?: ReactNode;
    className?: string;
}
/**
 * 语义分隔线（Divider）。
 * 统一消费 `--border-subtle`，避免手写裸 `divide-y` / `border` 在 Tailwind v4 下出现黑线。
 */
declare function Divider({ orientation, label, className, }: DividerProps): react.JSX.Element;

type DrawerSide = 'right' | 'left' | 'bottom';
/** 底部抽屉（BottomSheet）标准三档层高：compact（贴合内容，上限 50%）/ half（半屏 55%）/ tall（大半屏 82%） */
type DrawerDetent = 'compact' | 'half' | 'tall';
interface DrawerProps {
    open: boolean;
    onClose: () => void;
    side?: DrawerSide;
    /** 仅 `side="bottom"` 生效的层高档位，默认 `half`（55% 黄金半屏） */
    detent?: DrawerDetent;
    title?: ReactNode;
    description?: ReactNode;
    footer?: ReactNode;
    closeOnBackdrop?: boolean;
    closeOnEscape?: boolean;
    /** 仅在父级 `relative` 容器内渲染（不 Portal 到 body），适合分栏面板与手机预览框 */
    contained?: boolean;
    widthClassName?: string;
    ariaLabel?: string;
    children: ReactNode;
}
/**
 * 统一抽屉与移动端底部 BottomSheet（Drawer · 2.0）。
 *
 * 背景：桌面端侧滑详情与移动端底部操作面板共用同一模态遮罩与安全区机制。
 * 设计意图：通过 `side="right" | "left" | "bottom"` 一套原语覆盖三端场景，挂载于 `--z-drawer`，
 *           底部形态通过 `detent`（compact / half / tall）固化标准层高，避免内容少时缩成生硬短条。
 */
declare function Drawer({ open, onClose, side, detent, title, description, footer, closeOnBackdrop, closeOnEscape, contained, widthClassName, ariaLabel, children, }: DrawerProps): react.JSX.Element | null;

interface EmptyStateProps {
    title: string;
    description: string;
    action?: ReactNode;
    icon?: ReactNode;
    variant?: 'card' | 'minimal';
    as?: 'section' | 'div';
    testId?: string;
    className?: string;
    centerWithoutAction?: boolean;
}
/**
 * 背景：正式工作区和人物架在没有数据时都需要解释原因并给出下一步，不能各自维护一块空白提示。
 * 设计意图：基础层统一提供卡片态（默认）与工作区极简无边框居中态（minimal），并在无 action 时自动上下等分预留防文字顶偏。
 * 关键约束：默认 variant='card' 与 as='section' 保持所有人物架与既有单测零破坏；minimal 态不使用外框或重背景压迫阅读区。
 */
declare function EmptyState({ title, description, action, icon, variant, as, testId, className, centerWithoutAction, }: EmptyStateProps): react.JSX.Element;

interface ErrorBoundaryProps {
    children: react__default.ReactNode;
    title?: string;
    description?: string;
    reloadLabel?: string;
    onReload?: () => void;
    onError?: (error: Error, info: react__default.ErrorInfo) => void;
}
interface ErrorBoundaryState {
    hasError: boolean;
}
/**
 * 根级渲染错误边界：防止任意子树渲染异常导致整个应用白屏且无恢复入口。
 *
 * 背景：React 未捕获渲染异常会卸载整棵组件树，桌面/移动端 WebView 下用户缺乏刷新入口。
 * 设计意图：仅依赖基础 CSS 变量与内联兜底色，确保即使样式表异常也能稳定展示恢复界面。
 * 关键约束：同时导出 `RootErrorBoundary` 别名以向后兼容 OpenMigo 既有引用。
 */
declare class ErrorBoundary extends react__default.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps);
    static getDerivedStateFromError(): ErrorBoundaryState;
    componentDidCatch(error: Error, info: react__default.ErrorInfo): void;
    private handleReload;
    render(): string | number | bigint | boolean | Iterable<react__default.ReactNode> | Promise<string | number | bigint | boolean | react__default.ReactPortal | react__default.ReactElement<unknown, string | react__default.JSXElementConstructor<any>> | Iterable<react__default.ReactNode> | null | undefined> | react__default.JSX.Element | null | undefined;
}
declare const RootErrorBoundary: typeof ErrorBoundary;

interface ErrorStateProps {
    title: string;
    description: string;
    action?: ReactNode;
    className?: string;
}
/**
 * 背景：真实 IPC、网络和权限失败都必须给用户可执行的恢复路径，同时避免把内部错误细节泄露到产品界面。
 * 设计意图：基础层统一错误层级和恢复操作槽，调用方提供经过转换的用户文案及真实重试回调；不在组件内吞掉失败。
 * 关键约束：恢复入口区域始终占位，长错误文案可换行，错误态不能因有无按钮而改变容器几何或挤压相邻内容。
 */
declare function ErrorState({ title, description, action, className }: ErrorStateProps): react.JSX.Element;

interface FloatingActionButtonProps {
    icon: ReactNode;
    label: string;
    extendedLabel?: string;
    onClick: () => void;
    disabled?: boolean;
    /** 默认 fixed 悬浮于右下角；嵌入局部画布预览时可传 false 使用 absolute */
    fixed?: boolean;
    /** 当页面底部有 BottomTabBar 时传 true 自动抬高避让 */
    aboveTabBar?: boolean;
    className?: string;
}
/**
 * 移动端悬浮主操作按钮（FloatingActionButton / FAB · 2.0）。
 * 52px 拇指热区，支持纯图标圆形与带短文字的扩展胶囊两种形态，自动避让安全区与底部导航栏。
 */
declare function FloatingActionButton({ icon, label, extendedLabel, onClick, disabled, fixed, aboveTabBar, className, }: FloatingActionButtonProps): react.JSX.Element;

interface FormFieldProps {
    label: ReactNode;
    htmlFor?: string;
    required?: boolean;
    hint?: ReactNode;
    error?: ReactNode;
    actions?: ReactNode;
    children: ReactNode | ((ids: {
        controlId: string;
        hintId?: string;
        errorId?: string;
        describedBy?: string;
    }) => ReactNode);
    className?: string;
}
/**
 * 统一表单字段包装器（FormField）。
 *
 * 背景：表单里重复手写 label、必填标记、辅助说明与错误提示容易导致字号、间距与 aria 关联不一致。
 * 设计意图：支持直接传入子元素或 render-prop 获取稳定 `controlId` / `describedBy`，零业务耦合。
 * 关键约束：错误态仅用 `--danger` 与 `role="alert"` 表达，不破坏字段垂直节奏。
 */
declare function FormField({ label, htmlFor, required, hint, error, actions, children, className, }: FormFieldProps): react.JSX.Element;

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
    label: string;
    children: ReactNode;
    size?: 24 | 28 | 32 | 40 | 44;
}
/**
 * 背景：工作区的低频操作在 hover 时会显示或强化图标，若按钮尺寸由内容决定会推动标签和正文。
 * 设计意图：基础层统一操作槽的几何与无障碍名称，业务层只提供图标、语义和回调；不复制一套按钮皮肤。
 * 关键约束：label 必须同时作为 aria-label 和默认 title；尺寸只能使用固定阶梯，disabled/hover 不得改变布局盒子。
 */
declare const IconButton: react.ForwardRefExoticComponent<IconButtonProps & react.RefAttributes<HTMLButtonElement>>;

interface ImagePreviewImageProps {
    src: string;
    alt: string;
    className?: string;
    buttonClassName?: string;
    style?: CSSProperties;
    width?: number;
    height?: number;
}
/**
 * 背景：正式 Chat、朋友圈和人物世界中的静态图片原先各自只是裸 img，点击行为无法统一回流。
 * 设计意图：Foundation 提供一个不改变图片尺寸的触发器，把预览状态和 ImageViewer 绑定在同一处，业务层只提供真实图片地址与替代文本。
 * 关键约束：按钮必须是 block 且保留图片原有尺寸；预览层只在点击后挂载，不能为图片列表增加额外高度或改变布局。
 */
declare function ImagePreviewImage({ src, alt, className, buttonClassName, style, width, height }: ImagePreviewImageProps): react.JSX.Element;

interface ImageViewerItem {
    src: string;
    alt: string;
}
interface ImageViewerProps {
    items: readonly ImageViewerItem[];
    initialIndex?: number;
    open: boolean;
    onClose: () => void;
}
/**
 * 背景：Chat、朋友圈和人物世界资产都会展示图片，若各自实现放大层，工具栏、键盘和遮罩行为会逐渐分叉。
 * 设计意图：Foundation 只提供统一的图片查看器；调用方只注入图片列表和关闭动作，不承载业务语义或数据读取。
 * 关键约束：图片容器必须先占位，预览层不影响底层布局；工具栏固定在底部，缩放和平移只改变图片变换。
 */
declare function ImageViewer({ items, initialIndex, open, onClose }: ImageViewerProps): react.ReactPortal | null;

type InlineNoticeTone = 'danger' | 'warning' | 'success' | 'info';
interface InlineNoticeProps {
    tone?: InlineNoticeTone;
    role?: 'alert' | 'status';
    action?: ReactNode;
    testId?: string;
    className?: string;
    children: ReactNode;
}
/**
 * 背景：错误提示、成功反馈与能力边界提示此前在十余个业务组件内分别拼装 `color-mix(..., var(--danger))` 与圆角边框，透明度与内边距漂移。
 * 设计意图：Foundation 统一行内状态 / 警告 / 错误提示条的语义表面、边框对比度与可选尾部恢复动作槽。
 * 关键约束：`danger` 默认使用 `role="alert"`，其余语义默认 `role="status"`；允许调用方按场景显式指定 `role`。
 */
declare function InlineNotice({ tone, role, action, testId, className, children, }: InlineNoticeProps): react.JSX.Element;

interface ListGroupProps {
    title?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
    className?: string;
}
/**
 * 移动端原生感分组列表容器（ListGroup · 2.0）。
 * 单层白卡 + 内部自动轻分割线，适合手机端设置页、个人中心与菜单分组。
 */
declare function ListGroup({ title, footer, children, className }: ListGroupProps): react.JSX.Element;
interface ListCellProps {
    title: ReactNode;
    subtitle?: ReactNode;
    icon?: ReactNode;
    /** 左侧图标样式：默认 `plain` 裸图标无底色，按需传 `tinted` 显示浅底圆角块 */
    iconVariant?: 'plain' | 'tinted';
    value?: ReactNode;
    trailing?: ReactNode;
    /** 列表与详情并排时标记当前展示的记录。 */
    current?: boolean;
    showArrow?: boolean;
    onClick?: () => void;
    disabled?: boolean;
    tone?: 'default' | 'danger';
    className?: string;
}
/**
 * 移动端标准列表行（ListCell · 2.0）。
 * 最小 48px 触控高度，支持左图标（默认裸图标无底色）、主副文案、右侧值/控件与右箭头，点击态平滑反馈。
 */
declare function ListCell({ title, subtitle, icon, iconVariant, value, trailing, current, showArrow, onClick, disabled, tone, className, }: ListCellProps): react.JSX.Element;

interface MediaGalleryCardProps {
    as?: 'article' | 'button';
    interactive?: boolean;
    media: ReactNode;
    children: ReactNode;
    onClick?: MouseEventHandler<HTMLElement>;
    className?: string;
    bodyClassName?: string;
    'aria-label'?: string;
    'data-testid'?: string;
}
/**
 * 统一媒体画廊卡片（Foundation 原语）。
 *
 * 背景：礼物、文化角、家居物件与足迹列表此前各自手写媒体容器或裸图排版，卡片外框、圆角、内边距与悬停反馈不统一。
 * 设计意图：基于 `SurfaceCard` 收口「上方固定比例媒体 + 下方紧凑文本区」的陈列结构，尺寸配合 `LAYOUT_CLASSES.cardGrid` / `portraitGrid` 统一锁定。
 * 关键约束：不包含任何业务字段与 IPC；按钮态整体可点击，文章态把内部 `ActionButton` 聚焦触发器留在卡片体内。
 */
declare function MediaGalleryCard({ as, interactive, media, children, onClick, className, bodyClassName, 'aria-label': ariaLabel, 'data-testid': testId, }: MediaGalleryCardProps): react.JSX.Element;
interface MediaSceneBannerProps {
    media: ReactNode;
    children?: ReactNode;
    className?: string;
    'data-testid'?: string;
}
/**
 * 统一场景头卡（Foundation 原语）。
 *
 * 背景：房间或足迹场景图此前以 560px 全宽单列竖堆在列表顶部，挤压首屏内容并造成右侧大面积留白。
 * 设计意图：采用「左图（桌面固定 300px 宽 16/9）+ 右文」横向头卡承载场景图、描述与编辑动作，把首屏空间还给下方物件陈列网格。
 * 关键约束：保持媒体容器尺寸稳定，窄屏自动堆叠为上下排布。
 */
declare function MediaSceneBanner({ media, children, className, 'data-testid': testId, }: MediaSceneBannerProps): react.JSX.Element;

type MetricStripTone = 'default' | 'accent' | 'success' | 'danger';
type MetricStripVariant = 'card' | 'flush';
interface MetricStripItem {
    label: string;
    value: string;
    subValue?: string;
    title?: string;
    tone?: MetricStripTone;
}
interface MetricStripProps {
    items: readonly MetricStripItem[];
    /** card=独立圆角白卡；flush=无外框轻分割嵌入已有 SurfaceCard 内部，避免框中框 */
    variant?: MetricStripVariant;
    /** 窄抽屉等固定窄容器可显式锁定列数，避免 4 列强挤截断模型名 */
    columns?: 2 | 3 | 4;
    className?: string;
    style?: CSSProperties;
    'aria-label'?: string;
    'data-testid'?: string;
}
/**
 * 单层无竖线横排指标条（Foundation 2.0 原语）。
 *
 * 背景：四面封死的竖线网格在高密度页面中易产生视觉压迫感，且全 0 指标空占列位。
 * 设计意图：对齐设置 2.0 的「留白分组、无竖线、线不封死」语言，按有效项数自动适配 2/3/4 列；`flush` 态以轻内缩横线融入父卡。
 * 关键约束：仅承载只读数值展示，不画竖线方格；明暗四套主题保持可读对比度。
 */
declare function MetricStrip({ items, variant, columns, className, style, 'aria-label': ariaLabel, 'data-testid': testId, }: MetricStripProps): react.JSX.Element | null;

interface MobileTopBarProps {
    title: ReactNode;
    subtitle?: ReactNode;
    onBack?: () => void;
    backLabel?: string;
    leading?: ReactNode;
    trailing?: ReactNode;
    bordered?: boolean;
    sticky?: boolean;
    className?: string;
}
/**
 * 移动端顶部导航栏（MobileTopBar · 2.0）。
 * 自动避让 `env(safe-area-inset-top)`，提供 52px 标准触控高度与左右等宽槽位保证标题视觉居中。
 */
declare function MobileTopBar({ title, subtitle, onBack, backLabel, leading, trailing, bordered, sticky, className, }: MobileTopBarProps): react.JSX.Element;

interface ModalShellProps {
    open: boolean;
    onClose: () => void;
    ariaLabel: string;
    closeOnBackdrop?: boolean;
    closeOnEscape?: boolean;
    backdropTone?: 'subtle' | 'dim';
    /** 当子内容自带完整卡片外框（如 PermissionConfirmCard）时跳过默认面板包装，防止双重边框。 */
    barePanel?: boolean;
    testId?: string;
    className?: string;
    panelClassName?: string;
    panelStyle?: CSSProperties;
    children: ReactNode;
}
/**
 * 背景：未保存提醒、礼物弹窗与权限确认此前各自声明 `fixed inset-0 z-50`、`window` Esc 监听与遮罩点击关闭，导致层级不统一且易遗漏焦点/关闭策略。
 * 设计意图：Foundation 统一经 Portal 挂载到 `document.body`，集中管理 `--z-modal` 层级、遮罩点击关闭与 `Escape` 行为。
 * 关键约束：高风险确认或带不可逆操作/保存中状态必须显式传入 `closeOnBackdrop={false}` 与 `closeOnEscape={false}`。
 */
declare function ModalShell({ open, onClose, ariaLabel, closeOnBackdrop, closeOnEscape, backdropTone, barePanel, testId, className, panelClassName, panelStyle, children, }: ModalShellProps): react.JSX.Element | null;
type ConfirmDialogTone = 'accent' | 'warning' | 'danger';
interface ConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description?: ReactNode;
    icon?: ReactNode;
    tone?: ConfirmDialogTone;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmIcon?: ReactNode;
    confirmDisabled?: boolean;
    closeOnBackdrop?: boolean;
    closeOnEscape?: boolean;
    footerLeft?: ReactNode;
    testId?: string;
    maxWidthClassName?: string;
    children?: ReactNode;
}
/**
 * 背景：主进程高风险确认、质量验收费用确认与 MCP 输入确认原本各自手写 ModalShell 内部排版，
 *       容易出现图标尺寸、标题字号、间距与按钮顺序漂移。
 * 设计意图：在 ModalShell 同源导出标准确认弹窗组合体，统一圆形语义徽标、标题/描述、
 *           可选中间内容槽与底部右对齐「取消 + 实心主动作」布局。
 * 关键约束：复用 ModalShell 遮罩与 Esc 策略，高风险场景由调用方显式传 `closeOnBackdrop={false}`。
 */
declare function ConfirmDialog({ open, onClose, onConfirm, title, description, icon, tone, confirmLabel, cancelLabel, confirmIcon, confirmDisabled, closeOnBackdrop, closeOnEscape, footerLeft, testId, maxWidthClassName, children, }: ConfirmDialogProps): react.JSX.Element;

interface PageHeaderProps {
    title: ReactNode;
    subtitle?: ReactNode;
    eyebrow?: ReactNode;
    leading?: ReactNode;
    actions?: ReactNode;
    bordered?: boolean;
    className?: string;
}
/**
 * 统一页面标题区（PageHeader）。
 * 保持标题、说明与右侧操作槽在同一垂直基线，窄屏下自动换行不挤压按钮。
 */
declare function PageHeader({ title, subtitle, eyebrow, leading, actions, bordered, className, }: PageHeaderProps): react.JSX.Element;

interface AnchorRectLike {
    top: number;
    right: number;
    bottom: number;
    left: number;
}
type ViewportPreferredSide = 'right' | 'left' | 'bottom' | 'top';
interface ViewportSafePositionOptions {
    width: number;
    estimatedHeight: number;
    gap?: number;
    margin?: number;
    preferredSide?: ViewportPreferredSide;
    viewport?: {
        width: number;
        height: number;
    };
}
/**
 * 背景：下拉子菜单、批注弹层与工具菜单曾各自计算窗口边界，阈值与翻转策略不一且容易在窄屏越界或被裁切。
 * 设计意图：抽离纯函数根据触发框与首选展开方向自动检测剩余空间，空间不足时自动翻转对侧并 clamp 到安全视口内。
 * 关键约束：纯函数不依赖真实 DOM，可在单元测试中直接验证；返回值始终保证不超出 [margin, viewport - size - margin]。
 */
declare function computeViewportSafePosition(anchor: AnchorRectLike, options: ViewportSafePositionOptions): {
    top: number;
    left: number;
    side: ViewportPreferredSide;
};
type PopoverPlacement = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'fixed';
interface PopoverSurfaceProps {
    open: boolean;
    onClose?: () => void;
    containerRef?: RefObject<HTMLElement | null>;
    placement?: PopoverPlacement;
    portal?: boolean;
    anchorRect?: AnchorRectLike | null;
    preferredSide?: ViewportPreferredSide;
    width?: number;
    estimatedHeight?: number;
    gap?: number;
    role?: 'menu' | 'dialog' | 'listbox';
    ariaLabel?: string;
    ariaBusy?: boolean;
    closeOnOutsideClick?: boolean;
    closeOnEscape?: boolean;
    stopPropagation?: boolean;
    testId?: string;
    className?: string;
    style?: CSSProperties;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
    children: ReactNode;
}
/**
 * 背景：Chat、RightDock 与 Shell 曾各自手拼十余套 `var(--dropdown-bg)` 浮层壳、Portal 定位及外部点击/Esc 关闭逻辑。
 * 设计意图：Foundation 统一弹层表面 Token（圆角、边框、`var(--dropdown-bg)`、阴影与 `var(--z-popover)` 层级），提供可选 Portal + 碰边翻转定位与统一关闭事件。
 * 关键约束：默认不拦截 `aria-label` 与业务数据结构，外部可通过 `style` 或 `className` 微调宽高与内边距。
 */
declare function PopoverSurface({ open, onClose, containerRef, placement, portal, anchorRect, preferredSide, width, estimatedHeight, gap, role, ariaLabel, ariaBusy, closeOnOutsideClick, closeOnEscape, stopPropagation, testId, className, style, onMouseEnter, onMouseLeave, onKeyDown, children, }: PopoverSurfaceProps): react.JSX.Element | null;
interface FloatingMenuItemProps {
    active?: boolean;
    danger?: boolean;
    disabled?: boolean;
    icon?: ReactNode;
    trailing?: ReactNode;
    title?: string;
    description?: string;
    role?: 'menuitem' | 'menuitemradio' | 'option';
    ariaChecked?: boolean;
    ariaExpanded?: boolean;
    ariaHasPopup?: 'menu' | 'listbox' | 'dialog' | boolean;
    autoFocus?: boolean;
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    testId?: string;
    className?: string;
    children: ReactNode;
}
/**
 * 背景：业务下拉菜单行曾重复编写 `onMouseEnter` 改写 `style.background` 与杂散间距/选中高亮。
 * 设计意图：统一菜单行按钮交互状态（纯 Tailwind `hover:bg-[var(--hover-overlay)]` + 语义选中/危险态），支持可选副标题描述与左右插槽。
 */
declare const FloatingMenuItem: react.ForwardRefExoticComponent<FloatingMenuItemProps & react.RefAttributes<HTMLButtonElement>>;

type ProgressTone = 'accent' | 'success' | 'warning' | 'danger';
interface ProgressProps {
    /** 0-100；不传时显示不确定态条形进度 */
    value?: number;
    max?: number;
    label?: string;
    showValue?: boolean;
    tone?: ProgressTone;
    size?: 'sm' | 'md';
    className?: string;
}
/**
 * 统一进度条（Progress）。
 * 支持确定态百分比与不确定态加载条，提供标准 `role="progressbar"` 无障碍属性。
 */
declare function Progress({ value, max, label, showValue, tone, size, className, }: ProgressProps): react.JSX.Element;

interface RadioGroupOption<T extends string = string> {
    value: T;
    label: ReactNode;
    description?: ReactNode;
    disabled?: boolean;
}
interface RadioGroupProps<T extends string = string> {
    options: readonly RadioGroupOption<T>[];
    value: T;
    onChange: (value: T) => void;
    variant?: 'inline' | 'cards';
    ariaLabel?: string;
    className?: string;
}
/**
 * 统一单选组（RadioGroup · 2.0）。
 * 适用于 2–4 个互斥选项：支持紧凑行内态（`inline`）与带说明的卡片选择态（`cards`）。
 */
declare function RadioGroup<T extends string = string>({ options, value, onChange, variant, ariaLabel, className, }: RadioGroupProps<T>): react.JSX.Element;

interface ResizeHandleProps {
    orientation?: 'vertical' | 'horizontal';
    onResize: (deltaPx: number) => void;
    onResizeEnd?: () => void;
    /** 宿主控制实际尺寸及边界，供读屏报告当前值。 */
    range?: {
        min: number;
        max: number;
        value: number;
    };
    ariaLabel?: string;
    className?: string;
}
/**
 * 统一分栏拖拽手柄（ResizeHandle）。
 * 平时保持极细隐形热区，悬停或拖拽时柔和显色，支持指针捕获保证快速拖拽不脱手。
 */
declare function ResizeHandle({ orientation, onResize, onResizeEnd, range, ariaLabel, className, }: ResizeHandleProps): react.JSX.Element;

interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
    /** 是否保留稳定滚动条槽位，避免内容长度变化引起布局抖动 */
    stableGutter?: boolean;
    /** 是否始终轻度显示滚动条（默认仅滚动或悬停热区时淡入） */
    alwaysVisible?: boolean;
    /** 横向或双向滚动控制 */
    axis?: 'y' | 'x' | 'both';
}
/**
 * 统一滚动区域容器（ScrollArea）。
 * 复用 `styles.css` 全局 6px 隐形滚动条与 `.scrollbar-stable` / `.scrollbar-hover` 基线。
 */
declare const ScrollArea: react.ForwardRefExoticComponent<ScrollAreaProps & react.RefAttributes<HTMLDivElement>>;

interface SegmentedControlItem {
    id: string;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
}
/**
 * 背景：同一内容区域的模式选择曾在文件预览中重复声明按钮皮肤，选中态和窄宽表现容易漂移。
 * 设计意图：Foundation 只统一模式按钮的语义、颜色和固定几何，业务层继续决定当前模式和切换副作用；不把页面级导航伪装成 Tabs。
 * 关键约束：每个选项始终占据稳定操作槽，hover、disabled 和选中态不改变宽高；必须使用 aria-pressed 表达当前模式。
 */
declare function SegmentedControl({ items, value, onChange, ariaLabel, className }: {
    items: readonly SegmentedControlItem[];
    value: string;
    onChange: (id: string) => void;
    ariaLabel: string;
    className?: string;
}): react.JSX.Element;

/**
 * 正式界面的设计资产注册表。
 *
 * 背景：主题、字体比例和 token 分组同时被 Settings、Playground 与 Markdown 渲染器消费，
 *       分散维护会让开发者看到的主题清单与真实产品行为发生漂移。
 * 设计意图：只登记生产设计事实，不把 Playground 故事格或用户当前设置复制成第二套资产源；
 *       各消费方按稳定 theme id 派生自己的展示结构。
 * 关键约束：主题 id 是持久化与 DOM data-theme 的稳定接口；新增主题必须先在这里登记，
 *       不在组件内重新维护主题集合。
 */
type ThemeId = 'porcelain-blue' | 'yao-stone' | 'song-smoke' | 'deep-plum';
type FontScaleId = 'sm' | 'md' | 'lg';
type DesignTokenGroup = 'structure' | 'text' | 'accent' | 'semantic' | 'motion' | 'radius';
interface DesignThemeAsset {
    id: ThemeId;
    labelZh: string;
    descriptionZh: string;
    representativeColor: string;
    isDark: boolean;
    tokenGroups: readonly DesignTokenGroup[];
    material: string;
    colors: {
        app: string;
        panel: string;
        card: string;
        text: string;
        muted: string;
        accent: string;
        accentFg: string;
        accentHover: string;
        border: string;
        success: string;
        warning: string;
        danger: string;
    };
}
interface FontScaleAsset {
    id: FontScaleId;
    labelZh: string;
    descriptionZh: string;
}
declare const DESIGN_THEME_ASSETS: readonly DesignThemeAsset[];
declare const FONT_SCALE_ASSETS: readonly FontScaleAsset[];
declare const DESIGN_THEME_REGISTRY: Readonly<Record<ThemeId, DesignThemeAsset>>;
declare const FONT_SCALE_REGISTRY: Readonly<Record<FontScaleId, FontScaleAsset>>;
declare function isLightTheme(themeId: string): boolean;
/** 将持久化值校验为当前四主题；未知值回退到瓷青浅色主题，与启动底色保持一致且确保根节点有语义 token。 */
declare function normalizeThemeId(themeId: string | null | undefined): ThemeId;

interface ThemePickerProps {
    value: ThemeId;
    onChange: (theme: ThemeId) => void;
    compact?: boolean;
    ariaLabel?: string;
    className?: string;
}
/** 选中态由宿主管理，预览、取消和持久化沿用各应用原有流程。 */
declare function ThemePicker({ value, onChange, compact, ariaLabel, className }: ThemePickerProps): react.JSX.Element;

declare const SelectField: react.ForwardRefExoticComponent<SelectHTMLAttributes<HTMLSelectElement> & react.RefAttributes<HTMLSelectElement>>;

type SkeletonVariant = 'text' | 'block' | 'circle';
interface SkeletonProps {
    variant?: SkeletonVariant;
    width?: number | string;
    height?: number | string;
    lines?: number;
    className?: string;
    style?: CSSProperties;
}
/**
 * 统一骨架屏占位组件（Skeleton）。
 * 使用语义次级底色混合，适配全部 4 套深浅主题，无外部动画依赖。
 */
declare function Skeleton({ variant, width, height, lines, className, style, }: SkeletonProps): react.JSX.Element;

interface SliderProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    unit?: string;
    showValue?: boolean;
    disabled?: boolean;
    className?: string;
}
/**
 * 统一主题化滑块（Slider · 2.0）。
 * 自动关联 label、等宽数值读数与主题强调色，适用于透明度、语速、温度等连续数值调节。
 */
declare function Slider({ value, onChange, min, max, step, label, unit, showValue, disabled, className, }: SliderProps): react.JSX.Element;

type SpinnerSize = 'sm' | 'md' | 'lg';
interface SpinnerProps {
    size?: SpinnerSize;
    label?: string;
    showLabel?: boolean;
    className?: string;
}
/**
 * 统一加载指示器（Spinner）。
 * 遵循 Lucide 纤细线宽与语义主题色，支持 `prefers-reduced-motion` 并默认提供无障碍状态播报。
 */
declare function Spinner({ size, label, showLabel, className, }: SpinnerProps): react.JSX.Element;

type SurfaceCardPadding = 'none' | 'sm' | 'md' | 'lg';
interface SurfaceCardProps {
    as?: 'div' | 'article' | 'button';
    padding?: SurfaceCardPadding;
    interactive?: boolean;
    className?: string;
    style?: CSSProperties;
    onClick?: MouseEventHandler<HTMLElement>;
    'aria-label'?: string;
    'data-testid'?: string;
    children: ReactNode;
}
/**
 * 统一纸白卡片容器（Foundation 原语）。
 *
 * 背景：人物世界、日记、礼物、文化角等页面此前各自手写 rounded / border / card-bg / hover，
 * 导致圆角、内边距与悬停反馈发生漂移。
 * 设计意图：收口全站静态与可交互卡片的圆角、边框、底色与焦点轮廓，不夹带业务语义。
 * 关键约束：仅负责容器呈现，交互行为由调用方注入；可交互卡片固定保留焦点可见轮廓。
 */
declare function SurfaceCard({ as, padding, interactive, className, style, onClick, 'aria-label': ariaLabel, 'data-testid': testId, children, }: SurfaceCardProps): react.JSX.Element;

interface SwitchTrackProps {
    checked: boolean;
    size?: 'sm' | 'md';
}
/**
 * 背景：SettingSwitch、Playground 开关与动效开关各自重复编写滑块轨道 Tailwind 类与定位。
 * 设计意图：抽离纯视觉轨道原语 `SwitchTrack`，既供整行可点击容器复用（避免嵌套 `<button>`），也作为独立 `Switch` 的底层视觉。
 * 关键约束：仅负责轨道与滑块展示（`aria-hidden="true"`），交互语义与外边距占位稳定由外层按钮承担。
 */
declare function SwitchTrack({ checked, size }: SwitchTrackProps): react.JSX.Element;
interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    disabled?: boolean;
    size?: 'sm' | 'md';
    showLabel?: boolean;
    testId?: string;
    className?: string;
}
/**
 * 背景：开关曾长期分散于 SettingsFields 与 Playground 手写按钮，Foundation 目录缺少独立的通用开关原语。
 * 设计意图：复用 `ActionButton` + `SwitchTrack` 提供标准 `role="switch"` 基础控件，默认展示可见开关语义。
 */
declare function Switch({ checked, onChange, label, disabled, size, showLabel, testId, className, }: SwitchProps): react.JSX.Element;

interface TabStripItem {
    id: string;
    label: string;
    /** 可选原生悬停提示（如完整文件路径）；未提供时默认使用 label。 */
    title?: string;
    icon?: ReactNode;
    panelId?: string;
    testId?: string;
    separatorBefore?: boolean;
    badge?: ReactNode;
    /** 融合单排顶栏专用：未激活时收成图标态（保留 sr-only 语义名），选中后展开全文与关闭位。 */
    compactWhenInactive?: boolean;
}
interface TabStripProps {
    label: string;
    items: readonly TabStripItem[];
    activeId: string | null;
    onSelect: (id: string) => void;
    onClose?: (id: string) => void;
    itemTestId?: string;
    variant?: 'underline' | 'surface' | 'pill';
    /** 为 true 时按内容自然收缩（不占满剩余宽度），便于 `+` 按钮紧跟最后一个标签末尾 */
    shrink?: boolean;
}
/**
 * 背景：基础故事、工作区和文件预览曾各自实现标签，关闭位与键盘行为发生漂移，窄宽多标签也会直接硬裁切。
 * 设计意图：基础层统一呈现、键盘焦点、融合图标态与横向溢出边缘渐隐/滚轮浏览；实例数据、关闭后的选择及资源释放由业务层负责。
 * 关键约束：常规标签关闭位固定且常驻（非激活态弱化透明度）；紧凑图标态必须保留 sr-only 中文标签供无障碍与键盘定位，不能嵌套 button。
 */
declare function TabStrip({ label, items, activeId, onSelect, onClose, itemTestId, variant, shrink }: TabStripProps): react.JSX.Element;

type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
interface TagProps {
    children: ReactNode;
    tone?: TagTone;
    icon?: ReactNode;
    onRemove?: () => void;
    removeLabel?: string;
    className?: string;
}
/**
 * 分类标签与可移除芯片（Tag）。
 * 与纯状态提示用的 `Badge` 互补，支持前置图标与可移除关闭按钮。
 */
declare function Tag({ children, tone, icon, onRemove, removeLabel, className, }: TagProps): react.JSX.Element;

type TextFieldAppearance = 'outlined' | 'embedded';
type TextFieldProps = (InputHTMLAttributes<HTMLInputElement> | TextareaHTMLAttributes<HTMLTextAreaElement>) & {
    multiline?: boolean;
    /** 默认 outlined（开箱即带底色、圆角边框与标准高度）；仅嵌入复合容器时传 embedded */
    appearance?: TextFieldAppearance;
    /** 单行输入框前置图标（如搜索图标） */
    leadingIcon?: ReactNode;
    /** 单行输入框后置图标或轻控件 */
    trailingIcon?: ReactNode;
    wrapperClassName?: string;
};
/**
 * 统一文本输入框（TextField · 2.0 成品默认态）。
 *
 * 背景：1.0 时代为了兼容旧页面外层手写边框，默认透明无框导致每次使用都要手补 appearance 与 padding。
 * 设计意图：默认即为 2.0 `outlined` 独立框（min-h-8、--input-bg、--radius-input、柔和焦点环），与 SelectField / DateField 天然等高；
 *           仅在聊天输入卡等复合壳体内显式传 `appearance="embedded"` 去框。
 * 关键约束：hover / focus / disabled / aria-invalid 均不改变外部盒子几何尺寸。
 */
declare const TextField: react.ForwardRefExoticComponent<TextFieldProps & react.RefAttributes<HTMLInputElement | HTMLTextAreaElement>>;

interface TimeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
    value: string;
}
/**
 * 背景：伙伴勿扰设置只支持整点，裸数字输入容易让用户误解为任意数值配置。
 * 设计意图：复用 Foundation SelectField 的原生选择与键盘行为，不引入日期库或自定义浮层。
 * 关键约束：组件只表达 0–23 的小时值；不得显示分钟或承担保存、跨午夜判断和通知调度。
 */
declare const TimeSelect: react.ForwardRefExoticComponent<TimeSelectProps & react.RefAttributes<HTMLSelectElement>>;

type ToastType = 'success' | 'error' | 'warning' | 'info';
interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
    durationMs: number;
    onPresented?: () => void;
    onClick?: () => void;
}
type ToastPreviewItem = Omit<ToastItem, 'durationMs'> & {
    durationMs?: number;
};
interface ToastOptions {
    onPresented?: () => void;
    onClick?: () => void;
    durationMs?: number;
}
interface ToastContextValue {
    toast: (message: string, type?: ToastType, options?: ToastOptions) => void;
}
declare function useToast(): ToastContextValue;
declare function ToastProvider({ children }: {
    children: React.ReactNode;
}): react.JSX.Element;
declare function ToastBubble({ item, onDismiss, staticPreview, }: {
    item: ToastPreviewItem;
    onDismiss: (id: number) => void;
    staticPreview?: boolean;
}): react.JSX.Element;
/** Playground 只读预览：复用正式 ToastBubble，不触发全局通知。 */
declare function ToastPreview({ items }: {
    items: ToastPreviewItem[];
}): react.JSX.Element;

interface KbdProps {
    children: ReactNode;
    className?: string;
}
/**
 * 背景：工作区工具条、批注引导与快捷键设置曾各自声明 `<kbd>` 键帽样式。
 * 设计意图：抽离 `Kbd` 统一等宽字体、字号与语义底色，禁止散落硬编码键帽样式。
 */
declare function Kbd({ children, className }: KbdProps): react.JSX.Element;
interface TooltipProps {
    label: string;
    shortcut?: string;
    side?: 'top' | 'bottom' | 'right' | 'left';
    align?: 'start' | 'center' | 'end';
    disabled?: boolean;
    className?: string;
    children: ReactNode;
}
/**
 * 背景：原生浏览器 `title` 会弹出过宽失控的黑色或白底提示框，而各图标栏自写的 `group-hover` 提示又重复维护圆角、毛玻璃与快捷键徽标。
 * 设计意图：Foundation 提供轻量零 JS 延迟紧凑提示浮层（同时响应 hover 与键盘 `focus-within`），可附加 `<Kbd>` 快捷键提示。
 * 关键约束：仅作为视觉/快捷键辅助，不得替代被包裹按钮自身的可访问名称（`aria-label`）；文案保持 2~6 字短语。
 */
declare function Tooltip({ label, shortcut, side, align, disabled, className, children, }: TooltipProps): react.JSX.Element;

interface WorkspaceSubtoolbarAnnotateAction {
    active: boolean;
    onToggle: () => void;
    hint?: string;
}
interface WorkspaceSubtoolbarSaveAction {
    dirty: boolean;
    saving: boolean;
    count?: number;
    onSave: () => void;
}
interface WorkspaceSubtoolbarCopyAction {
    copied: boolean;
    label?: string;
    onCopy: () => void;
}
interface WorkspaceSubtoolbarProps {
    leading?: ReactNode;
    center?: ReactNode;
    trailing?: ReactNode;
    /** Codex 风格批注模式开关：位于 leading 右侧，点击或按 Ctrl+Shift+. 开启/退出批注模式 */
    annotateAction?: WorkspaceSubtoolbarAnnotateAction;
    /** 标准保存槽位：仅在 `dirty` 为真时显示，位于左侧模式切换/批注图标之后 */
    saveAction?: WorkspaceSubtoolbarSaveAction;
    /** 标准复制槽位：位于自定义 `trailing` 之后、系统外开之前 */
    copyAction?: WorkspaceSubtoolbarCopyAction;
    /** 标准系统外开槽位：固定处于工具栏最右侧，保持全工作区统一肌肉记忆 */
    onOpenExternal?: () => void;
    children?: ReactNode;
    className?: string;
    testId?: string;
}
/**
 * 工作区面板统一子工具栏（Foundation 原语）。
 *
 * 背景：右侧工作区预览器（Markdown/代码/HTML/PDF/Word/PPT/表格）与工具面板（审阅/终端/侧聊/浏览器）
 * 此前各自手写 `.workspace-subtoolbar` 容器、不同尺寸的小图标与动作顺序，导致保存位置飘忽、图标偏小不够精致且部分文件缺系统外开入口。
 * 设计意图：收口二级工具栏容器与动作契约：
 * - 左侧固定放模式切换 / 批注图标 / 保存（仅 dirty 时出现）；
 * - 中间按需居中放翻页控件（`center`）；
 * - 右侧固定顺序：`自定义 trailing → 复制 → ↗ 用系统应用打开`；
 * - 标准图标统一使用 `28px` 圆角操作槽 + `15px` / `strokeWidth={1.75}` 清晰描边。
 * 关键约束：复用 `.workspace-subtoolbar` Token 样式；若提供 `center` 则固定三列等分对齐，避免中间页码随左右文本长度抖动。
 */
declare function WorkspaceSubtoolbar({ leading, center, trailing, annotateAction, saveAction, copyAction, onOpenExternal, children, className, testId, }: WorkspaceSubtoolbarProps): react.JSX.Element;

interface WorkspaceToolMenuItem {
    id: string;
    label: string;
    icon: ReactNode;
}
/**
 * 背景：正式右坞和 Playground 候选都需要新增工作区工具，重复实现会让键盘行为、焦点回收和操作槽逐渐漂移。
 * 设计意图：Foundation 复用 `PopoverSurface` + `FloatingMenuItem` 统一菜单行为与几何，调用方继续决定实例创建、隔离状态与真实资源生命周期；不把业务菜单数据写进基础层。
 * 关键约束：打开后首项可聚焦，ArrowUp/Down 循环，Escape 回到触发器；选择后关闭并恢复触发器焦点，触发器尺寸固定。
 */
declare function WorkspaceToolMenu({ items, onSelect, testId }: {
    items: readonly WorkspaceToolMenuItem[];
    onSelect: (id: string) => void;
    testId?: string;
}): react.JSX.Element;

interface SurfaceTheme {
    mode: 'light' | 'dark';
    background: string;
    surface: string;
    text: string;
    muted: string;
    border: string;
    accent: string;
    fontFamily: string;
}
/**
 * 背景：同屏候选覆盖局部 CSS 变量，读取 html 的主题会让高亮与图表跟错表面。
 * 设计意图：从真实渲染位置采样语义 token；不让业务复制色板或额外传主题补丁。
 * 关键约束：局部 color-scheme 优先，旧主题 ID 仅作兼容；只观察祖先属性且卸载断开订阅。
 */
declare function useSurfaceTheme(ref: RefObject<HTMLElement | null>): SurfaceTheme | null;

/**
 * 背景：列表和详情分别声明 padding / mx-auto 导致返回与正文错位。
 * 设计意图：共享数值和样式工厂，展厅读同一来源而非复制尺寸。
 * 关键约束：仅调用方显式使用时生效，不改变现有正式页面默认布局。
 */

declare const SPACING: {
    readonly tight: 8;
    readonly compact: 12;
    readonly normal: 16;
    readonly relaxed: 20;
    readonly wide: 24;
    readonly message: 28;
    readonly spacious: 32;
};
declare const CONTENT_LAYOUT: {
    readonly gutter: 16;
    readonly readingWidth: 672;
    readonly sectionGap: 20;
};
/** 与 src/index.css `:root` 中的 `--z-*` 阶梯严格一一对应，供行内 `style={{ zIndex }}` 使用。 */
declare const Z_INDEX: {
    readonly base: "var(--z-base)";
    readonly sticky: "var(--z-sticky)";
    readonly floating: "var(--z-floating)";
    readonly drawer: "var(--z-drawer)";
    readonly popover: "var(--z-popover)";
    readonly modal: "var(--z-modal)";
    readonly overlaySelect: "var(--z-overlay-select)";
    readonly toast: "var(--z-toast)";
};
declare const LAYOUT_DENSITIES: {
    readonly compact: {
        readonly label: "紧凑";
        readonly gutter: 12;
        readonly section: 12;
        readonly card: 12;
    };
    readonly standard: {
        readonly label: "标准";
        readonly gutter: 16;
        readonly section: 20;
        readonly card: 16;
    };
    readonly relaxed: {
        readonly label: "宽松";
        readonly gutter: 24;
        readonly section: 24;
        readonly card: 24;
    };
};
type LayoutDensityId = keyof typeof LAYOUT_DENSITIES;
declare function layoutDensityStyle(id: LayoutDensityId): CSSProperties;
declare const LAYOUT_PROFILES: {
    readonly chat: {
        readonly label: "Chat";
        readonly gutterSmall: 16;
        readonly gutterLarge: 24;
        readonly block: 32;
        readonly section: 28;
        readonly cardSmall: 16;
        readonly cardLarge: 16;
        readonly list: 12;
        readonly width: 800;
    };
    readonly settings: {
        readonly label: "设置";
        readonly gutterSmall: 16;
        readonly gutterLarge: 24;
        readonly block: 20;
        readonly section: 16;
        readonly cardSmall: 16;
        readonly cardLarge: 20;
        readonly list: 12;
        readonly width: 768;
    };
    readonly world: {
        readonly label: "人物世界";
        readonly gutterSmall: 16;
        readonly gutterLarge: 16;
        readonly block: 16;
        readonly section: 20;
        readonly cardSmall: 16;
        readonly cardLarge: 16;
        readonly list: 12;
        readonly width: 672;
    };
    readonly workspace: {
        readonly label: "工作区";
        readonly gutterSmall: 12;
        readonly gutterLarge: 16;
        readonly block: 16;
        readonly section: 12;
        readonly cardSmall: 12;
        readonly cardLarge: 12;
        readonly list: 8;
        readonly width: null;
    };
};
type LayoutProfileId = keyof typeof LAYOUT_PROFILES;
/**
 * 背景：共享组件不能因展厅密度实验改变正式默认值。
 * 设计意图：仅候选根节点显式注入继承变量，正式组件保留原值作为 fallback。
 * 关键约束：不能挂到 documentElement；嵌入另一场景时必须重新选择作用域。
 */
declare function layoutProfileStyle(id: LayoutProfileId): CSSProperties;
declare const LAYOUT_CLASSES: {
    readonly gutter: "px-[var(--layout-gutter-small,1rem)] sm:px-[var(--layout-gutter-large,1.5rem)]";
    readonly block: "py-[var(--layout-block,1rem)]";
    readonly section: "space-y-[var(--layout-section,1rem)]";
    readonly grid: "gap-[var(--layout-list,0.75rem)]";
    readonly cardGrid: "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(190px,220px))] gap-4";
    readonly portraitGrid: "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(150px,176px))] gap-4";
    readonly list: "space-y-[var(--layout-list,0.75rem)]";
    readonly card: "p-[var(--layout-card-small,1rem)] sm:p-[var(--layout-card-large,1.25rem)]";
};
declare const LAYOUT_EXCEPTIONS: readonly [{
    readonly key: "navigation";
    readonly label: "侧栏与工具栏";
    readonly owner: "Sidebar / TabStrip";
    readonly reason: "固定命中区，不属于内容页边距";
}, {
    readonly key: "media";
    readonly label: "图片画廊";
    readonly owner: "ImageViewer / 图片网格";
    readonly reason: "按比例和列数占位，不使用阅读宽度";
}, {
    readonly key: "canvas";
    readonly label: "代码与终端";
    readonly owner: "CodeBlock / Terminal";
    readonly reason: "保持等宽内容与独立滚动";
}];
declare function contentGutterStyle(): {
    padding: 16;
    minWidth: number;
};
declare function readingContentStyle(profile?: LayoutProfileId): {
    readonly width: "100%";
    readonly maxWidth: "none" | 800 | 672 | 768;
    readonly minWidth: 0;
    readonly marginInline: "auto";
};
/**
 * 人物世界各画廊共享的统一媒体图框档位（单一事实源）。
 * - card：网格卡片统一 4/3 横卡（礼物、文化角、家居物件、足迹）
 * - portrait：立绘与穿搭 3/4 竖卡（衣柜列表）
 * - portraitHero：正在穿着全身主视觉 3/4 竖框（限宽 200px，与陈列单卡保持协调）
 * - overview：宽幅总览大图 16/9 + 限宽 460px（家居总览、足迹详情，避免挤压同屏内容）
 * - scene：单空间场景头图 16/9 + 限宽 300px（配合 MediaSceneBanner 左图右文横排）
 */
declare const MEDIA_FRAME_PRESETS: {
    readonly card: {
        readonly aspectRatio: "4 / 3";
    };
    readonly portrait: {
        readonly aspectRatio: "3 / 4";
    };
    readonly portraitHero: {
        readonly aspectRatio: "3 / 4";
        readonly maxWidth: 200;
    };
    readonly overview: {
        readonly aspectRatio: "16 / 9";
        readonly maxWidth: 460;
    };
    readonly scene: {
        readonly aspectRatio: "16 / 9";
        readonly maxWidth: 300;
    };
};
type MediaFramePreset = keyof typeof MEDIA_FRAME_PRESETS;
declare function mediaFrameStyle(preset: MediaFramePreset): CSSProperties;

interface ThemeTransitionOrigin {
    x: number;
    y: number;
}
interface TransitionMrcapThemeOptions {
    origin?: ThemeTransitionOrigin;
    persist?: boolean;
    storageKey?: string;
    /** 在 View Transition 回调内部同步触发 React 状态更新（例如 `flushSync(() => setTheme(next))`）。 */
    onApply?: (theme: ThemeId) => void;
}
/**
 * 在根节点应用语义主题并可选持久化到 localStorage。
 *
 * 背景：Vite 消费项目在不复制 `public/startup.js` 时仍需要统一、安全的主题切换与初始化入口。
 * 设计意图：与 `startup.js` 共享同一 `data-theme` / `data-font-scale` 与 `localStorage` 键名契约。
 * 关键约束：SSR 或无 DOM 环境下静默空操作，未知主题值统一回退到 `porcelain-blue`。
 */
declare function applyMrcapTheme(themeId: string | null | undefined, options?: {
    persist?: boolean;
    storageKey?: string;
}): ThemeId;
/** 从指针点击事件或触发元素计算主题扩散原点（键盘触发回退到元素中心）。 */
declare function getThemeTransitionOrigin(source?: {
    clientX?: number;
    clientY?: number;
    currentTarget?: Element | null;
} | Element | null): ThemeTransitionOrigin | undefined;
/**
 * 带宣纸墨韵羽化扩散 + 边缘主题色柔光动效的主题切换（源自 OpenMigo）。
 *
 * 关键约束：尊重 `prefers-reduced-motion: reduce`，不支持 View Transitions API 时自动无痛瞬切；
 *          连续快速切换时通过递增序号防旧回调误清临时属性。
 */
declare function transitionMrcapTheme(themeId: string | null | undefined, options?: TransitionMrcapThemeOptions): ThemeId;
declare function applyMrcapFontScale(scale: string | null | undefined, options?: {
    persist?: boolean;
    storageKey?: string;
}): FontScaleId;
/** 从 localStorage 恢复主题与字号并安装隐形滚动条显隐控制；返回卸载函数。 */
declare function installScrollbarAutoHide(): () => void;
declare function initMrcapRuntime(options?: {
    themeKey?: string;
    fontScaleKey?: string;
}): () => void;

/**
 * mrcap-ui 基础组件资产注册表（单一事实源）。
 *
 * 背景：Playground 展厅、AI Skill 与文档都需要知道当前包正式提供哪些 Foundation 组件。
 * 设计意图：用统一结构登记基础组件，展厅分组与统计只从这里派生。
 * 关键约束：中文主名 `labelZh` 与英文辅助名 `labelEn` 结构化分离；新增组件必须同步登记。
 */
type FoundationGroupId = 'buttons' | 'input-form' | 'selection' | 'overlay' | 'badge-tag' | 'state-feedback' | 'loading-progress' | 'cards-media' | 'layout-nav' | 'mobile';
interface FoundationGroupDefinition {
    id: FoundationGroupId;
    labelZh: string;
    descriptionZh: string;
}
interface FoundationComponentRecord {
    key: string;
    exportName: string;
    labelZh: string;
    labelEn: string;
    group: FoundationGroupId;
    descriptionZh: string;
}
declare const FOUNDATION_GROUPS: readonly FoundationGroupDefinition[];
type ComponentMaturity = 'experimental' | 'preview' | 'stable' | 'deprecated';
type ComponentEvidenceTier = 'stable' | 'needs-consumer' | 'needs-local' | 'unverified';
interface ComponentReview {
    maturity: ComponentMaturity;
    unit: boolean;
    browser?: string;
    fixture?: string;
    consumer?: string;
}
interface ComponentRegistrySummary {
    total: number;
    byMaturity: Record<ComponentMaturity, number>;
    byEvidence: {
        unit: number;
        browser: number;
        fixture: number;
        consumer: number;
        none: number;
    };
    byTier: Record<ComponentEvidenceTier, number>;
    tiers: Record<ComponentEvidenceTier, string[]>;
}
declare const MRCAP_UI_COMPONENTS: readonly (FoundationComponentRecord & {
    review: ComponentReview;
})[];
declare function getComponentsByGroup(groupId: FoundationGroupId): (FoundationComponentRecord & {
    review: ComponentReview;
})[];
/**
 * 计算单个组件的证据缺口分层。
 *
 * 背景：55 项注册资产处于不同验收阶段，仅看 stable/preview 二分无法直接指导下一轮补证优先级。
 * 设计意图：按 docs/quality.md 晋级门槛拆为四层——已稳定、待补真实产品（单测+浏览器已齐）、待补本地证据、四项均未登记。
 * 关键约束：不自动晋级 maturity；即使已补齐全部证据，未显式标为 stable 也不会归入 stable 层。
 */
declare function getComponentEvidenceTier(review: ComponentReview): ComponentEvidenceTier;
/**
 * 汇总组件注册表的成熟度、四类证据覆盖与缺证分层统计。
 *
 * 背景：产品能力矩阵、质量文档与回归测试需要共享同一份统计口令，避免手工计数漂移。
 * 设计意图：纯函数实时派生统计和每层组件列表，保持注册表作为单一事实源。
 * 关键约束：仅统计传入注册表条目，不推断未登记测试或未验证的外部导入为稳定。
 */
declare function getComponentRegistrySummary(components?: readonly (FoundationComponentRecord & {
    review: ComponentReview;
})[]): ComponentRegistrySummary;

declare const FOUNDATION_STORIES: readonly [{
    readonly key: "actions";
    readonly group: "buttons";
    readonly title: "文字动作按钮";
    readonly exports: readonly ["ActionButton"];
}, {
    readonly key: "buttons";
    readonly group: "buttons";
    readonly title: "基础按钮与图标按钮";
    readonly exports: readonly ["Button", "IconButton"];
}, {
    readonly key: "fields";
    readonly group: "input-form";
    readonly title: "表单字段与输入框";
    readonly exports: readonly ["FormField", "TextField"];
}, {
    readonly key: "choices";
    readonly group: "input-form";
    readonly title: "复选框、开关、单选组与滑块";
    readonly exports: readonly ["CheckboxField", "Switch", "RadioGroup", "Slider"];
}, {
    readonly key: "selectors";
    readonly group: "selection";
    readonly title: "下拉、可搜索选择、日期与整点时间";
    readonly exports: readonly ["SelectField", "Combobox", "DateField", "TimeSelect"];
}, {
    readonly key: "tabs";
    readonly group: "selection";
    readonly title: "标签切换与分段选择";
    readonly exports: readonly ["TabStrip", "SegmentedControl", "ThemePicker"];
}, {
    readonly key: "dialogs";
    readonly group: "overlay";
    readonly title: "模态框、抽屉与命令面板";
    readonly exports: readonly ["ModalShell", "ConfirmDialog", "Drawer", "CommandPalette", "Tooltip", "PopoverSurface"];
}, {
    readonly key: "menus";
    readonly group: "overlay";
    readonly title: "下拉菜单与右键菜单";
    readonly exports: readonly ["DropdownMenu", "ContextMenu"];
}, {
    readonly key: "confirmation";
    readonly group: "overlay";
    readonly title: "折叠披露与应用内确认";
    readonly exports: readonly ["Disclosure", "ConfirmPanel"];
}, {
    readonly key: "labels";
    readonly group: "badge-tag";
    readonly title: "徽标与可移除标签";
    readonly exports: readonly ["Badge", "Tag"];
}, {
    readonly key: "avatars";
    readonly group: "badge-tag";
    readonly title: "语义头像";
    readonly exports: readonly ["Avatar"];
}, {
    readonly key: "notifications";
    readonly group: "state-feedback";
    readonly title: "行内提示与全局 Toast";
    readonly exports: readonly ["InlineNotice", "ToastProvider", "useToast"];
}, {
    readonly key: "states";
    readonly group: "state-feedback";
    readonly title: "空态与错误态";
    readonly exports: readonly ["EmptyState", "ErrorState", "ErrorBoundary"];
}, {
    readonly key: "loading";
    readonly group: "loading-progress";
    readonly title: "加载指示器、进度条与骨架屏";
    readonly exports: readonly ["Spinner", "Progress", "Skeleton"];
}, {
    readonly key: "metrics";
    readonly group: "cards-media";
    readonly title: "指标条与轻量数据表格";
    readonly exports: readonly ["MetricStrip", "DataTable"];
}, {
    readonly key: "media";
    readonly group: "cards-media";
    readonly title: "可放大图片与全屏预览";
    readonly exports: readonly ["ImagePreviewImage", "ImageViewer", "SurfaceCard", "MediaGalleryCard"];
}, {
    readonly key: "headers";
    readonly group: "layout-nav";
    readonly title: "页面标题、详情顶栏与滚动区";
    readonly exports: readonly ["PageHeader", "DetailHeader", "WorkspaceSubtoolbar", "ScrollArea", "useSurfaceTheme", "Divider"];
}, {
    readonly key: "split";
    readonly group: "layout-nav";
    readonly title: "分栏拖拽手柄";
    readonly exports: readonly ["ResizeHandle"];
}, {
    readonly key: "tools";
    readonly group: "layout-nav";
    readonly title: "工作区快捷菜单";
    readonly exports: readonly ["WorkspaceToolMenu", "PopoverSurface"];
}, {
    readonly key: "mobile";
    readonly group: "mobile";
    readonly title: "移动端设计规范";
    readonly exports: readonly ["MobileTopBar", "BottomTabBar", "ListGroup", "ListCell", "ActionSheet", "FloatingActionButton"];
}];
type FoundationStory = typeof FOUNDATION_STORIES[number];

export { ActionButton, type ActionButtonProps, type ActionButtonSize, type ActionButtonTone, type ActionButtonVariant, ActionSheet, type ActionSheetAction, type ActionSheetProps, type AnchorRectLike, Avatar, type AvatarProps, type AvatarSize, type AvatarStatus, Badge, type BadgeProps, type BadgeTone, BottomTabBar, type BottomTabBarProps, type BottomTabItem, Button, type ButtonProps, type ButtonTone, CONTENT_LAYOUT, type CalendarCell, CheckboxField, type CheckboxFieldProps, Combobox, type ComboboxOption, type ComboboxProps, CommandPalette, type CommandPaletteItem, type CommandPaletteProps, type ComponentEvidenceTier, type ComponentMaturity, type ComponentRegistrySummary, type ComponentReview, ConfirmDialog, type ConfirmDialogProps, type ConfirmDialogTone, ConfirmPanel, ContextMenu, type ContextMenuProps, DESIGN_THEME_ASSETS, DESIGN_THEME_REGISTRY, DataTable, type DataTableColumn, type DataTableProps, DateField, type DateFieldProps, type DesignThemeAsset, type DesignTokenGroup, DetailHeader, type DetailHeaderProps, Disclosure, type DisclosureProps, Divider, type DividerProps, Drawer, type DrawerDetent, type DrawerProps, type DrawerSide, DropdownMenu, type DropdownMenuItem, type DropdownMenuProps, EmptyState, ErrorBoundary, type ErrorBoundaryProps, ErrorState, FONT_SCALE_ASSETS, FONT_SCALE_REGISTRY, FOUNDATION_GROUPS, FOUNDATION_STORIES, FloatingActionButton, type FloatingActionButtonProps, FloatingMenuItem, type FontScaleAsset, type FontScaleId, FormField, type FormFieldProps, type FoundationComponentRecord, type FoundationGroupDefinition, type FoundationGroupId, type FoundationStory, IconButton, ImagePreviewImage, ImageViewer, type ImageViewerItem, InlineNotice, type InlineNoticeTone, Kbd, LAYOUT_CLASSES, LAYOUT_DENSITIES, LAYOUT_EXCEPTIONS, LAYOUT_PROFILES, type LayoutDensityId, type LayoutProfileId, ListCell, type ListCellProps, ListGroup, type ListGroupProps, MEDIA_FRAME_PRESETS, MRCAP_UI_COMPONENTS, type MediaFramePreset, MediaGalleryCard, type MediaGalleryCardProps, MediaSceneBanner, type MediaSceneBannerProps, MetricStrip, type MetricStripItem, type MetricStripProps, type MetricStripTone, type MetricStripVariant, MobileTopBar, type MobileTopBarProps, ModalShell, PageHeader, type PageHeaderProps, type ParsedIsoDate, type PopoverPlacement, PopoverSurface, Progress, type ProgressProps, type ProgressTone, RadioGroup, type RadioGroupOption, type RadioGroupProps, ResizeHandle, type ResizeHandleProps, RootErrorBoundary, SPACING, ScrollArea, type ScrollAreaProps, SegmentedControl, type SegmentedControlItem, SelectField, Skeleton, type SkeletonProps, type SkeletonVariant, Slider, type SliderProps, Spinner, type SpinnerProps, type SpinnerSize, SurfaceCard, type SurfaceCardPadding, type SurfaceCardProps, type SurfaceTheme, Switch, SwitchTrack, TabStrip, type TabStripItem, Tag, type TagProps, type TagTone, TextField, type TextFieldAppearance, type TextFieldProps, type ThemeId, ThemePicker, type ThemePickerProps, type ThemeTransitionOrigin, TimeSelect, type TimeSelectProps, ToastBubble, type ToastItem, type ToastOptions, ToastPreview, type ToastPreviewItem, ToastProvider, type ToastType, Tooltip, type TransitionMrcapThemeOptions, type ViewportPreferredSide, type ViewportSafePositionOptions, WorkspaceSubtoolbar, type WorkspaceSubtoolbarAnnotateAction, type WorkspaceSubtoolbarCopyAction, type WorkspaceSubtoolbarProps, type WorkspaceSubtoolbarSaveAction, WorkspaceToolMenu, type WorkspaceToolMenuItem, Z_INDEX, applyMrcapFontScale, applyMrcapTheme, buildCalendarGrid, computeViewportSafePosition, contentGutterStyle, formatIsoDate, getComponentEvidenceTier, getComponentRegistrySummary, getComponentsByGroup, getThemeTransitionOrigin, initMrcapRuntime, installScrollbarAutoHide, isLightTheme, layoutDensityStyle, layoutProfileStyle, mediaFrameStyle, normalizeThemeId, parseIsoDate, readingContentStyle, transitionMrcapTheme, useSurfaceTheme, useToast };
