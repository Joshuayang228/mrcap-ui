# mrcap-ui v0.1.0 施工合同

> 状态：**已完成并验收（v0.1.0）**
> 日期：2026-12-18
> 目标仓库：`d:\瓶盖的AI碎碎念\积核\项目\个人项目\mrcap-ui`（远端：`https://github.com/Joshuayang228/mrcap-ui`）
> 来源事实源：`my-agent`（OpenMigo v0.1.7）与 `_template/ui-foundation`（v0.1.2）及 `英语学习` 消费端修复

---

## 1. 目标与边界

### 本次要解决的真实问题
1. 终结 L2 `_template/ui-foundation`「拷贝模式」造成的版本分叉（`my-agent` v0.1.7、L2 v0.1.2、`英语学习` 本地私改三份漂移）。
2. 补齐上次 L2 抽离遗漏的已上线资产（`Toast`、`ErrorBoundary`）、Playground 已调好但未独立拆文件的 8 个基础控件，以及从 63 行正则升级回完整 TypeScript AST 防退化门禁。
3. 提供独立可运行的 Playground 展厅（可静态部署到 `AIthoughts.cn`），并以 `英语学习` 作为第一个真实消费端完成端到端迁移验证。

### 核心不变式（红线）
- **100% 继承 `my-agent` 设计语言**：不改名 4 套主题（`porcelain-blue` 瓷青、`yao-stone` 曜石、`song-smoke` 松烟、`deep-plum` 绛紫）、3 档字号（`sm`/`md`/`lg`）、`--radius-*`、`--motion-*`、`--z-*`、`--type-*`、`--sb-alpha` 等全部 CSS 变量。
- **100% 保持原组件 API 兼容**：现有 29 个基础组件 + `Toast` 保持导出符号与 Props 向后兼容，迁移时消费方只需改 `import` 路径。
- **零业务依赖**：核心包 `peerDependencies` 仅限 `react`（`>=19`）、`react-dom`（`>=19`）、`lucide-react`，不打入 bundle。
- **Tailwind v4 零配置扫描**：根目录 `styles.css` 显式声明 `@source "./dist";`，消费方只需 `@import "mrcap-ui/styles.css";`。

### 明确不做（Out of Scope，不塞进 v0.1.0）
- **不动 `my-agent` 生产代码**：`v0.1.0` 验收完成前不修改 `my-agent` 任何文件；后续是否切回 `mrcap-ui` 另开批次。
- **不纳入重型开发/业务专属组件**：`DiffViewer`（依赖 `MarkdownRenderer`）、`mermaid-renderer`（依赖 `mermaid`）、`syntax-highlight-theme`（依赖 `react-syntax-highlighter`）、`tool-cards`、`markdown`、`asset-table`、`file-tree`、`resize-handle` 不进 `v0.1.0` 核心包，避免拖累普通 App 体积。
- **不强塞尚未在 `my-agent` 生产落地的候选交互件**：`Combobox`、`DropdownMenu`、`ContextMenu`、`Command` 目前在 `my-agent` 仍处于 Playground 候选态，不在 `v0.1.0` 硬抽；待实际项目出现第二个消费场景时再进 `v0.2.0`。
- **不提前拍脑门造全新移动端组件**：`BottomSheet` / `Drawer` 等等 `英语学习` 迁移后按真实痛点在 `v0.2.0` 增量补充（但已验证的 safe-area 与响应式热区修复在 `v0.1.0` 全部合入，见 §3.1）。
- **不发布公共 npmjs.org**：走 GitHub 开源仓库 + Git Tag 依赖（`"mrcap-ui": "github:Joshuayang228/mrcap-ui#v0.1.0"`），发版 Tag 中提交编译好的 `dist/`，消费方 `npm install` 零编译开销。

---

## 2. 产物结构与导出契约

```text
mrcap-ui/
├── package.json              # 多出口 exports + peerDependencies + files 白名单
├── tsup.config.ts            # 构建 dist/index.js(.d.ts) 与 dist/gate.js(.d.ts)
├── styles.css                # 发包根样式入口（含 @source "./dist"; + 全套 tokens/主题/滚动条）
├── startup.js                # 首屏零闪屏主题同步 + 滚动条显隐脚本
├── skills/
│   └── mrcap-ui.md           # 给消费项目 AI 读的组件与样式规范 Skill
├── src/
│   ├── index.ts              # 主出口：组件 + 设计资产 + 布局原语 + 注册表
│   ├── shared/
│   │   ├── design-asset-registry.ts
│   │   └── content-layout.ts
│   ├── registry/
│   │   ├── ui-component-registry.ts
│   │   └── foundation-story-registry.ts
│   ├── components/           # 39 个 Foundation 组件（31 平移 + 8 扶正）
│   └── gate/
│       └── index.ts          # 可复用 TypeScript AST 防退化门禁（runMrcapUiGate / auditMrcapUi）
├── playground/               # 独立 Vite 展厅应用（npm run dev / npm run build:playground）
├── tests/                    # 组件单测 + 门禁正反例测试 + 注册表一致性测试
├── AGENTS.md / CLAUDE.md
└── docs/
```

### `package.json` 导出表
| 导出路径 | 目标 | 用途 |
|---|---|---|
| `mrcap-ui` | `./dist/index.js` + `./dist/index.d.ts` | 全部组件、设计资产、布局原语、注册表 |
| `mrcap-ui/styles.css` | `./styles.css` | Token、4 套主题、3 档字号、滚动条、Foundation 样式契约 + `@source "./dist";` |
| `mrcap-ui/startup.js` | `./startup.js` | 首屏零闪屏主题初始化 + 悬停滚动条脚本 |
| `mrcap-ui/gate` | `./dist/gate.js` + `./dist/gate.d.ts` | 消费项目一键接入的 AST 防退化门禁 |
| `mrcap-ui/skills/mrcap-ui.md` | `./skills/mrcap-ui.md` | 消费项目 AI 协作规则 |

---

## 3. 组件与资产清单（精确到文件）

### 3.1 直接原汁原味平移 + 合入三边已验证修复（31 个组件 + 2 个共享原语 + 运行时/启动资产）
全部经静态依赖扫描确认零业务耦合，并经 MD5 三边比对（`my-agent` v0.1.7 vs L2 v0.1.2 vs `英语学习` Capacitor/Web）收口全部实测修复：
- **交互原语（9）**：`ActionButton`、`Button`、`IconButton`、`TextField`、`SelectField`（**采纳 `英语学习` 升级版**：可见 `<button role="combobox">` 根治 Windows Chromium / Android WebView 双三角箭头与文字不居中，保留 `sr-only` `<select>` 100% 兼容 `<option>`/`<optgroup>`/`change`/`forwardRef`）、`CheckboxField`、`Switch`、`DateField`、`TimeSelect`
- **容器与浮层（6）**：`SurfaceCard`、`ModalShell`（含 `ConfirmDialog`，**合入 `英语学习` 的 `env(safe-area-inset-top/bottom)` 兜底**，桌面端 `env()` 为 0 零变化）、`ConfirmPanel`、`PopoverSurface`、`Tooltip`、`Disclosure`
- **导航与反馈（10）**：`TabStrip`、`SegmentedControl`（**合入 `英语学习` 的移动端响应式热区 `h-8 px-3.5 text-[13.5px] sm:h-7 sm:px-2.5 sm:text-[11.5px]`**，桌面端 `>=640px` 与 `my-agent` 100% 一致）、`Badge`、`InlineNotice`、`EmptyState`、`ErrorState`、`MetricStrip`、`DetailHeader`、`WorkspaceSubtoolbar`、`WorkspaceToolMenu`
- **媒体与钩子（4）**：`ImageViewer`、`ImagePreviewImage`、`MediaGalleryCard`、`useSurfaceTheme`
- **补漏平移（2）**：
  - `Toast`（`ToastProvider`、`useToast`、`ToastBubble`、`ToastPreview`，来自 `my-agent/src/components/Toast.tsx`，容器底部补 `env(safe-area-inset-bottom)` 兼容移动端）
  - `ErrorBoundary`（基于 `my-agent/src/RootErrorBoundary.tsx`，修正 `--bg-canvas` → `--bg-primary` 并支持自定义 `title`/`description`/`reloadLabel`，同时导出别名 `RootErrorBoundary` 保持兼容）
- **共享原语与运行时辅助（3）**：`design-asset-registry.ts`、`content-layout.ts`、`runtime.ts`（导出 `applyMrcapTheme` / `applyMrcapFontScale` / `installScrollbarAutoHide`，与 `<head>` 同步防闪屏脚本 `startup.js` 互补，解决 Vite 项目不拷 `public/startup.js` 时的零配置接入）
- **样式与启动脚本（2）**：`styles.css`（含 `@source "./dist";` + 合并 `英语学习` 的 `.foundation-text-field-outlined { background: var(--input-bg); }` 修复）、`startup.js`

### 3.2 从 `my-agent` Playground 扶正为独立组件（8 个）
均已在 `my-agent` 的 `foundation-story-registry.ts` 登记并在 `UiControlsPanel` / `FoundationAdvancedStories` 调好视觉基线，本次拆出为正式可 `import` 组件（严格沿用现有 CSS 变量与圆角/色阶）：
1. `FormField`（label、required、hint、error、`aria-describedby` 自动关联）
2. `Spinner`（`sm` / `md` / `lg`、尊重 `prefers-reduced-motion`、`role="status"`）
3. `Skeleton`（文本/块/圆占位、脉冲动画）
4. `Progress`（确定态百分比 + 不确定态、`role="progressbar"`）
5. `Tag`（分类标签与可移除芯片、`tone` 与 `onRemove`）
6. `Divider`（水平/垂直分隔线、可选居中文字，使用 `--border-subtle`）
7. `ScrollArea`（复用 6px 隐形滚动条与 `scrollbar-gutter: stable` 基线）
8. `PageHeader`（统一页面标题、副标题、面包屑/返回与右侧操作槽）

### 3.3 AST 防退化门禁（`mrcap-ui/gate`）
从 `my-agent/__tests__/unit/foundation-enforcement-gate.test.ts` 提炼通用规则，导出纯函数 `auditMrcapUi(options)`（返回结构化违规数组，不强绑定 Vitest 版本，任何测试框架一行断言即可接入）：
1. 禁业务层裸 `<input>`（允许 `file`/`range`/`color`/`checkbox`）、`<textarea>`、`<select>`、`type="date"`
2. 禁 `<TextField title={...}>`（防原生超长 tooltip）
3. 禁 `<fieldset className="... m-0 ...">`（防 Tailwind v4 零权重覆写 `space-y-*`）
4. 禁不带显式颜色的裸 `ring-1/2/4/8` 与裸 `divide-y/x`
5. 禁魔法 `z-[N]`（`N >= 10`）与裸 `z-30/40/50`
6. 禁 `overflow-hidden` 的 `<section>` 内嵌 `role="menu"`（防裁剪菜单）
7. 禁 `EmptyState` / `ErrorState` 外层套 `items-center justify-center p-6..12` 居中大留白容器
8. 校验宿主 CSS 不含冲突的 `scrollbar-width: thin`

---

## 4. 实施步骤与验收门禁

### 阶段 S1：核心包搭建 + 39 组件 + AST 门禁
- 初始化 `package.json`、`tsconfig.json`、`tsup.config.ts`、`vitest.config.ts`、`styles.css`、`startup.js`、`skills/mrcap-ui.md`。
- 完成 31 组件平移 + 8 组件扶正 + `mrcap-ui/gate` 封装 + 单元测试（含门禁正反例测试）。
- **验收标准**：`npm run typecheck`、`npm run test`、`npm run build` 全绿；检查 `dist/` 不含任何 React/Lucide 打包残留。

### 阶段 S2：独立 Playground 展厅
- 基于 `ui-component-registry` + `foundation-story-registry` 搭建独立 Vite 展厅（4 套主题实时切换 + 3 档字号实时切换 + 分组浏览全部 39 个组件四态）。
- **验收标准**：`npm run build:playground` 产出零报错静态站点，浏览器实测 4 主题与核心交互（`SelectField` Portal、`ModalShell`、`Toast`、`DateField`、`FormField` 等）样式完整。

### 阶段 S3：`英语学习` 真实消费试点（关键防翻车验证）
- 将 `英语学习` 的 `src/components/foundation/` 与 `src/styles/tokens.css` 切换为依赖 `mrcap-ui`（先本地联调，再切换为 GitHub Tag）。
- 将 `英语学习` 的门禁测试切换为调用 `auditMrcapUi`。
- **验收标准**：`英语学习` 的 `tsc`、`vitest`、`npm run build` 全绿，且在浏览器实看页面确认 Tailwind v4 `@source "./dist";` 生效、样式与迁移前一致（零裸奔、零回归）。

### 阶段 S4：GitHub 开源发版与索引收口
- 创建并推送 `https://github.com/Joshuayang228/mrcap-ui`，提交含 `dist/` 的发版提交并打 `v0.1.0` Tag。
- 在 `英语学习` 中将依赖切换为 `"mrcap-ui": "github:Joshuayang228/mrcap-ui#v0.1.0"` 并干净 `npm install` 复验构建通过。
- 在 L2 `_template/ui-foundation/README.md` 标注「已升级为 `mrcap-ui`，新项目请直接安装 `github:Joshuayang228/mrcap-ui#v0.1.0`」（保留旧文件不删，防历史引用断裂）。

---

## 5. 回滚与风控

- `英语学习` 迁移前先确认工作区状态；如发现任何不可接受的样式/打包问题，一条 `git checkout` 即可完整回退，零数据风险。
- `my-agent` 在整个 `v0.1.0` 周期内零改动，零回归风险。
