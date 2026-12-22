# mrcap-ui 前端设计、组件与工程规范（AI 总入口）

> 适用于所有已安装 `mrcap-ui` 的 React 19 + Tailwind v4 项目。
> 消费项目只需在自身 `AGENTS.md` 声明：**写前端页面、改布局或做信息排布前，按下方场景表读取对应专题规范**。

## 1. 4 份专题规范路由（零重叠，按需读取）

| 你正在做什么 | 必读专题 |
|---|---|
| 页面结构、信息排布、标题/副标题、配色、透明度、圆角、排版、三面隔离 | `visual-and-info.md` |
| 控件选型、设置页与复杂表单、冷启动引导、按钮/Tooltip、零抖动、Store 与防竞态 | `interaction-and-state.md` |
| 手机浏览器、PWA、Capacitor（Android / iOS）页面与触控适配 | `mobile-guidelines.md` |
| 完成页面后自检、上线前量化巡检、以及 18 条 AST 机器拦截红线 | `audit-and-gates.md` |

## 按区域复用紧凑样式（v0.8）

引入样式后即可使用下列公开类。保留默认控件作为常规表单和大按钮的首选。紧凑布局限定在操作行或面板，避免给整个应用加密度类。浮层通过 portal 挂载时，把类传给实际面板的 `panelClassName`。

| 使用位置 | 传入的 className | 效果 |
|---|---|---|
| 工具栏、弹窗操作区、空态容器 | `foundation-compact-actions` | 内部 ActionButton 的 sm、md 使用 meta 字号，最小高度分别为 1.75rem 和 2rem |
| 紧凑设置面板 | `foundation-compact-form` | 同上，并收紧 SelectField 和桌面描边输入框 |
| SegmentedControl 与提交 ActionButton | `foundation-compose-mode` 和 `foundation-compose-submit` | 40rem 起收紧，建议放在紧凑操作区外 |
| 多行描边 TextField | `foundation-compact-editor` | 配合 rows 控制行数，行高 1.5 |
| 主、次编辑 TextField | `foundation-edit-primary` 和 `foundation-edit-secondary` | 细指针使用正文或控件字号，粗指针保留输入字号下限 |

紧凑标签用 `var(--type-label)`，辅助提示用 `var(--type-hint)`。不要依赖内部 Tailwind 类名推断组件尺寸。

粗指针下上述紧凑动作、下拉触发器、模式切换和提交按钮用 ::after 扩展到 44px 高。独立文件选择标签可加 `foundation-touch-target`。该类需要空闲的 ::after 和可溢出的父级。相邻行中心距至少 44px，必要时用局部 `--touch-offset-y` 移动热区，并实测两行边缘命中。不要给实际文本输入框添加伪元素触区。

## 2. 30 秒接入

```css
/* src/index.css 首行（已内置 Tailwind v4 @source、4 套主题、3 档字号、隐形滚动条） */
@import "mrcap-ui/styles.css";
```

```ts
// src/main.tsx
import { initMrcapRuntime } from 'mrcap-ui'
initMrcapRuntime()
```

```ts
// tests/foundation-gate.test.ts
// srcDir 指向实际有 TSX 的源码目录。路径无效、排除后零文件或指定的 CSS 缺失时，门禁抛错。
import { auditMrcapUi, formatMrcapGateViolations } from 'mrcap-ui/gate'
it('遵守 mrcap-ui 规范', () => {
  const violations = auditMrcapUi({ srcDir: 'src/components', cssPath: 'src/index.css' })
  expect(violations, formatMrcapGateViolations(violations)).toEqual([])
})
```

## 3. 55 个 2.0 成品组件速查

- **按钮**：`ActionButton`、`Button`、`IconButton`
- **表单**：`TextField`（默认即 2.0 `outlined`，支持 `leadingIcon`/`multiline`）、`FormField`、`CheckboxField`（支持 `label`）、`Switch`、`RadioGroup`、`Slider`
- **选择**：`SelectField`、`Combobox`、`DateField`、`TimeSelect`、`TabStrip`、`SegmentedControl`、`ThemePicker`
- **浮层与菜单**：`ModalShell`、`ConfirmDialog`、`ConfirmPanel`、`Drawer`（含 BottomSheet）、`PopoverSurface`、`DropdownMenu`、`ContextMenu`、`CommandPalette`、`Tooltip`、`Kbd`、`Disclosure`
- **状态与加载**：`ToastProvider` / `useToast`、`EmptyState`、`ErrorState`、`InlineNotice`、`ErrorBoundary`、`Spinner`、`Skeleton`、`Progress`
- **展示与布局**：`SurfaceCard`、`DataTable`、`MediaGalleryCard`、`MetricStrip`、`Badge`、`Tag`、`Avatar`、`ImageViewer`、`ImagePreviewImage`、`PageHeader`、`DetailHeader`、`ScrollArea`、`Divider`、`ResizeHandle`、`WorkspaceSubtoolbar`、`WorkspaceToolMenu`、`useSurfaceTheme`
- **移动端套件**：`MobileTopBar`、`BottomTabBar`、`ActionSheet`、`ListGroup` / `ListCell`、`FloatingActionButton`
