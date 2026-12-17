# mrcap-ui 前端组件与样式规范（供消费项目 AI 阅读）

> 适用于已安装 `mrcap-ui` 的所有 React 19 + Tailwind v4 项目。

## 1. 接入方式

1. 样式入口（`src/index.css` 首行）：
   ```css
   @import "mrcap-ui/styles.css";
   ```
   `mrcap-ui/styles.css` 已内置 Tailwind v4 的 `@source "./dist";`、4 套语义主题（`porcelain-blue` 瓷青 / `yao-stone` 曜石 / `song-smoke` 松烟 / `deep-plum` 绛紫）、3 档字号（`sm` / `md` / `lg`）与全局 6px 悬停隐形滚动条，**无需额外修改 Tailwind 配置**。
2. 运行时初始化（`src/main.tsx` 或 `App.tsx`）：
   ```ts
   import { initMrcapRuntime } from 'mrcap-ui'
   initMrcapRuntime()
   ```
   （若需要首屏 `<head>` 零闪屏同步脚本，可将 `node_modules/mrcap-ui/startup.js` 引入 `public/startup.js`。）
3. 门禁接入（`tests/foundation-gate.test.ts`）：
   ```ts
   import { auditMrcapUi, formatMrcapGateViolations } from 'mrcap-ui/gate'

   it('遵守 mrcap-ui Foundation 规范', () => {
     const violations = auditMrcapUi({ srcDir: 'src/components', cssPath: 'src/index.css' })
     expect(violations, formatMrcapGateViolations(violations)).toEqual([])
   })
   ```

## 2. 必须优先复用的组件（严禁手写原生替代）

- **按钮**：`ActionButton`、`Button`、`IconButton`
- **表单**：`TextField`、`FormField`、`SelectField`、`DateField`、`TimeSelect`、`CheckboxField`、`Switch`
- **选择与切换**：`TabStrip`、`SegmentedControl`
- **浮层与确认**：`ModalShell`、`ConfirmDialog`、`ConfirmPanel`、`PopoverSurface`、`Tooltip`、`Disclosure`
- **状态与反馈**：`ToastProvider` / `useToast`、`EmptyState`、`ErrorState`、`InlineNotice`、`ErrorBoundary`
- **加载与进度**：`Spinner`、`Skeleton`、`Progress`
- **卡片、徽标与布局**：`SurfaceCard`、`MediaGalleryCard`、`MetricStrip`、`Badge`、`Tag`、`PageHeader`、`DetailHeader`、`ScrollArea`、`Divider`、`WorkspaceSubtoolbar`、`WorkspaceToolMenu`、`ImageViewer`、`ImagePreviewImage`

## 3. 铁律（由 `mrcap-ui/gate` 自动拦截）

1. 禁止业务组件手写原生 `<input>`（允许 `file`/`range`/`color`/`checkbox`/`radio`）、`<textarea>`、`<select>`、`type="date"`。
2. 禁止 `<TextField title={...}>`。
3. 禁止 `<fieldset className="... m-0 ...">`（Tailwind v4 零权重会覆写 `space-y-*`）。
4. 禁止不带显式颜色类的裸 `ring-1/2/4/8` 与裸 `divide-y/x`（须写 `divide-[var(--border-subtle)]` 等）。
5. 禁止手写魔法 `z-[N]`（`N >= 10`）与裸 `z-30/40/50`，一律使用 `Z_INDEX` 或 `var(--z-*)`。
6. 禁止在 `overflow-hidden` 的 `<section>` 内直接嵌套 `role="menu"`。
7. 禁止在 `EmptyState` / `ErrorState` 外套居中大留白容器。
8. 禁止在 CSS 中写 `scrollbar-width: thin`。

## 4. 三层定制方式（不 fork 组件库）

1. **换肤**：在宿主 `src/index.css` 覆写 `:root` 或 `[data-theme="..."]` 中的 `--accent`、`--radius-card` 等 CSS 变量。
2. **微调**：通过组件的 `className`、`style` 与 Slot Props 调整局部间距或图标。
3. **组合**：在业务目录组合 `mrcap-ui` 原语封装业务组件。
