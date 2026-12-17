# mrcap-ui 前端设计、组件与工程规范（AI 总入口）

> 适用于所有已安装 `mrcap-ui` 的 React 19 + Tailwind v4 项目。
> 消费项目只需在自身 `AGENTS.md` 声明：**写前端页面、改布局或做信息排布前，必须先读本文件，并按任务场景读取对应子规范**。

## 1. 场景路由（按需读取，勿凭感觉发挥）

| 你正在做什么 | 必读规范 |
|---|---|
| 设计新页面、排布信息、写标题/副标题/空态/卡片 | `info-architecture.md`（信息呈现与去重铁律） |
| 选色、调透明度/毛玻璃、定圆角/阴影/留白/图标 | `design-taste.md`（视觉与材质审美原则） |
| 选表单控件、写按钮主次、Tooltip、弹窗/浮层交互 | `interaction-rules.md`（交互防呆与四态规范） |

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

## 3. 优先复用的 39 个 Foundation 组件

- **按钮**：`ActionButton`（默认 `md`，自带 `gap-1.5` 与 `busy`）、`Button`、`IconButton`
- **输入与表单**：`TextField`（默认即 2.0 `outlined` 成品框，支持 `leadingIcon` / `multiline`）、`FormField`、`SelectField`、`DateField`、`TimeSelect`、`CheckboxField`（支持 `label`）、`Switch`
- **选择与切换**：`TabStrip`、`SegmentedControl`
- **浮层与确认**：`ModalShell`、`ConfirmDialog`、`ConfirmPanel`、`PopoverSurface`、`Tooltip`、`Kbd`、`Disclosure`
- **状态与反馈**：`ToastProvider` / `useToast`、`EmptyState`、`ErrorState`、`InlineNotice`、`ErrorBoundary`
- **加载与进度**：`Spinner`、`Skeleton`、`Progress`
- **卡片、徽标与布局**：`SurfaceCard`、`MediaGalleryCard`、`MetricStrip`、`Badge`、`Tag`、`PageHeader`、`DetailHeader`、`ScrollArea`、`Divider`、`WorkspaceSubtoolbar`、`WorkspaceToolMenu`、`ImageViewer`、`ImagePreviewImage`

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
