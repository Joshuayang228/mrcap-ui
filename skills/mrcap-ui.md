# mrcap-ui 前端设计、组件与工程规范（AI 总入口）

> 适用于所有已安装 `mrcap-ui` 的 React 19 + Tailwind v4 项目。
> 消费项目只需在自身 `AGENTS.md` 声明：**写前端页面、改布局或做信息排布前，必须先读本文件，并按任务场景读取对应子规范**。

## 1. 场景路由（按需读取，勿凭感觉发挥）

| 你正在做什么 | 必读规范 |
|---|---|
| 设计页面结构、排布信息、写标题/副标题/空态/数据状态 | `info-architecture.md`（信息呈现、中英分层、三面隔离与数据真实性） |
| 选色、调透明度/毛玻璃、定圆角/阴影/留白/排版/滚动条 | `design-taste.md`（视觉与材质审美 · 2.0 表面基线） |
| 设计设置页、多步骤配置表单、首次冷启动引导 | `settings-and-forms.md`（设置信息架构与复杂表单规范） |
| 设计 Store、流式回合、异步水合与并发防竞态 | `state-and-concurrency.md`（前端状态架构与并发治理） |
| 选表单控件、写按钮/Tooltip/弹窗、处理异步与状态切换 | `interaction-rules.md`（交互防呆、零抖动与四态规范） |
| 开发手机 Web / PWA / Capacitor 移动端页面 | `mobile-guidelines.md`（移动端无 Hover、安全区与触控规范） |
| 完成页面后做自检、视觉巡检或交互验收 | `ui-audit-checklist.md`（量化设计与交互审计清单） |

## 2. 最小接入方式

1. 样式入口（`src/index.css` 首行）：
   ```css
   @import "mrcap-ui/styles.css";
   ```
   已内置 Tailwind v4 `@source "./dist";`、4 套语义主题（`porcelain-blue` 瓷青 / `yao-stone` 曜石 / `song-smoke` 松烟 / `deep-plum` 绛紫）、3 档字号（`sm` / `md` / `lg`）与全局 6px 悬停隐形滚动条。
2. 运行时初始化（`src/main.tsx`）：
   ```ts
   import { initMrcapRuntime } from 'mrcap-ui'
   initMrcapRuntime()
   ```
3. AST 防退化门禁（`tests/foundation-gate.test.ts`）：
   ```ts
   import { auditMrcapUi, formatMrcapGateViolations } from 'mrcap-ui/gate'

   it('遵守 mrcap-ui Foundation 规范', () => {
     const violations = auditMrcapUi({ srcDir: 'src/components', cssPath: 'src/index.css' })
     expect(violations, formatMrcapGateViolations(violations)).toEqual([])
   })
   ```

## 3. 54 个 2.0 成品 Foundation 组件清单

- **按钮**：`ActionButton`（默认 `md`、自带 `gap-1.5` 与 `busy`）、`Button`、`IconButton`
- **输入与表单**：`TextField`（默认即 2.0 `outlined` 成品框，支持 `leadingIcon` / `trailingIcon` / `multiline`）、`FormField`、`CheckboxField`（支持 `label`）、`Switch`、`RadioGroup`、`Slider`
- **选择与切换**：`SelectField`、`Combobox`（可搜索下拉）、`DateField`、`TimeSelect`、`TabStrip`、`SegmentedControl`
- **浮层、菜单与命令**：`ModalShell`、`ConfirmDialog`、`ConfirmPanel`、`Drawer`（支持右侧抽屉与移动端底部 BottomSheet）、`PopoverSurface`、`DropdownMenu`、`ContextMenu`、`CommandPalette`（`⌘K` 命令面板）、`Tooltip`、`Kbd`、`Disclosure`
- **徽标、标签与头像**：`Badge`、`Tag`、`Avatar`
- **状态与反馈**：`ToastProvider` / `useToast`、`EmptyState`、`ErrorState`、`InlineNotice`、`ErrorBoundary`
- **加载与进度**：`Spinner`、`Skeleton`、`Progress`
- **卡片、表格与媒体**：`SurfaceCard`、`MediaGalleryCard`、`MetricStrip`、`DataTable`、`ImageViewer`、`ImagePreviewImage`
- **布局与工具栏**：`PageHeader`、`DetailHeader`、`ScrollArea`、`Divider`、`ResizeHandle`、`WorkspaceSubtoolbar`、`WorkspaceToolMenu`、`useSurfaceTheme`
- **移动端套件（Mobile Pack）**：`MobileTopBar`、`BottomTabBar`、`ActionSheet`、`ListGroup` / `ListCell`、`FloatingActionButton`（配合 `Drawer side="bottom"`）

## 4. 9 条硬红线（由 `mrcap-ui/gate` 自动拦截）

1. 禁止业务组件手写原生 `<input>`（允许 `file`/`range`/`color`/`checkbox`/`radio`）、`<textarea>`、`<select>`、`type="date"`。
2. 禁止 `<TextField title={...}>`。
3. 禁止 `<fieldset className="... m-0 ...">`（Tailwind v4 零权重会覆写 `space-y-*`）。
4. 禁止不带显式颜色类的裸 `ring-1/2/4/8` 与裸 `divide-y/x`。
5. 禁止手写魔法 `z-[N]`（`N >= 10`）与裸 `z-30/40/50`，一律使用 `Z_INDEX` 或 `var(--z-*)`。
6. 禁止在 `overflow-hidden` 的 `<section>` 内嵌套 `role="menu"`。
7. 禁止在 `EmptyState` / `ErrorState` 外套居中大留白容器。
8. 禁止在 CSS 中写 `scrollbar-width: thin`。

## 5. 三层定制方式（不 fork 组件库）

1. **换肤**：在宿主 `src/index.css` 覆写 `:root` 或 `[data-theme="..."]` 的语义变量。
2. **微调**：通过 `className`、`style` 与 Slot Props 调整局部间距或图标。
3. **组合**：在业务目录组合 `mrcap-ui` 原语封装业务组件。
