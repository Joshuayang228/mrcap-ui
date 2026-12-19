# AGENTS.md — mrcap-ui 项目权威规则

<!-- RULE_HIERARCHY:START -->
> 规则层级：**L4 · 独立项目规则**
> 规则链（父 → 子）：`L1 <Vault>/AGENTS.md` → `L2 <Vault>/积核/项目/AGENTS.md` → `L3 <Vault>/积核/项目/个人项目/AGENTS.md` → `L3.5 <Vault>/积核/项目/个人项目/中台/AGENTS.md` → `L4 <Vault>/积核/项目/个人项目/中台/mrcap-ui/AGENTS.md`
> 加载约定：仅适用于 `<Vault>`（`瓶盖的AI碎碎念`）内部；始终按父 → 子读取。若 Agent 从子目录或独立 Git repo root 启动且未自动加载上层规则，必须主动补读；冲突时近层优先，安全红线不可覆盖。
<!-- RULE_HIERARCHY:END -->

> `AGENTS.md` 是本项目面向所有开发 Agent 的 canonical source。
> Claude Code 通过同目录 `CLAUDE.md` 的 `@AGENTS.md` 导入；其他工具直接读取。

## 项目定位

`mrcap-ui` 是瓶盖先生个人 App 工厂的前端 Foundation 组件库与设计系统（开源仓库 `Joshuayang228/mrcap-ui`，并作为 `AIthoughts.cn` 的在线 UI 样式库展厅），直接脱胎于 OpenMigo（`my-agent`）长期打磨的桌面/Web 设计语言。

产品方向优先保护：

- **零重写继承 OpenMigo 设计语言** — 4 套正式主题（`porcelain-blue` 瓷青、`yao-stone` 曜石、`song-smoke` 松烟、`deep-plum` 绛紫）、3 档字号（`sm`/`md`/`lg`）、8 级 `--z-*` 层级阶梯、圆角与动效 Token、6px 悬停隐形滚动条，全部作为单一事实源维护，不另起炉灶。
- **零业务耦合 + 轻量 Peer 依赖** — 核心出口 `mrcap-ui` 只依赖 `react`、`react-dom`、`lucide-react` 作为 `peerDependencies`，严禁混入任何具体 App 的业务逻辑、IPC、存储或重型第三方编辑器。
- **开箱即用 + 可三层定制** — 消费项目通过 Git Tag（`"mrcap-ui": "github:Joshuayang228/mrcap-ui#vX.Y.Z"`）安装，支持「CSS 变量换肤 → `className`/Slot 局部微调 → 业务组合封装」三层定制。
- **AI 友好与自动防退化** — 自带可复用 TypeScript AST 门禁（`mrcap-ui/gate`）和 AI 协作 Skill（`skills/mrcap-ui.md`），让消费项目里的 AI 编码天然遵守组件规范。

## 启动上下文

文档分四维：**产品**（`docs/modules/`）· **技术**（`docs/architecture.md`）· **质量**（`docs/quality.md`）· **账本**（`docs/progress.md` / `changelog.md` / `wishlist.md` / `pitfalls.md` / `decisions.md` / `rules-feedback.md`）；**施工合同**位于 `docs/requirements/`。

| 任务 | 先读 |
|------|------|
| 新版本规划 / 范围对齐 | `docs/requirements/README.md` → 对应施工合同 |
| 新增/修改 Foundation 组件 | `docs/architecture.md` → `src/registry/ui-component-registry.ts` → `src/styles/tokens.css` |
| 修改 AST 门禁或打包出口 | `docs/quality.md` → `src/gate/` → `package.json` |
| 展厅 / 视觉验收 | `playground/` → `src/registry/foundation-story-registry.ts` |

## 规则冲突优先级

1. **安全红线** — 禁止泄露凭据、XSS（禁裸 `dangerouslySetInnerHTML`）、原型链污染
2. **用户显式指令** — 用户明确说「这样做」
3. **开发流程规范** — 本文档与施工合同边界
4. **代码风格标准** — 命名、格式、注释三要素
5. **建议性规则** — 性能优化、可读性建议

## 硬约束（常驻，必须默认执行）

### 架构分层依赖方向

```text
playground/（展厅）→ src/index.ts（库主出口）
                          ↓
            src/components/ → src/shared/（设计资产与布局原语）
src/gate/（独立 Node AST 门禁入口，不依赖 React DOM）
```

- **禁止反向依赖**：`src/shared/` 禁止 import `src/components/`；`src/components/` 禁止 import `playground/` 或 `src/gate/`；`src/gate/` 禁止 import `react` / `react-dom`。
- **禁止把 Peer 依赖打进产物**：`react`、`react-dom`、`lucide-react`、`typescript`（gate 用）严禁打进 `dist/` bundle。

### Tailwind v4 样式契约

- `styles.css` 必须包含 `@source "./dist";`（发包根目录），确保消费项目无需手改 Tailwind v4 配置即可自动扫描 `node_modules/mrcap-ui/dist/` 中的所有工具类。
- 禁止在组件里写不带颜色的裸 `ring-1/2/4/8`、裸 `divide-y/x`、裸 `z-30/40/50` 或魔法 `z-[N]`、`<fieldset m-0>`、`<TextField title={...}>`、`scrollbar-width: thin`。

### 发包与导出契约

- `package.json` 的 `exports`、`files`、`tsup.config.ts` 三处必须同步：
  - `.` → 核心组件 + 设计资产 + 布局原语（ESM + `.d.ts`）
  - `./styles.css` → 全套 Token、4 套主题、滚动条基线与 `@source`
  - `./startup.js` → 首屏零闪屏主题同步 + 滚动条显隐脚本
  - `./gate` → 可复用 AST 防退化门禁函数
  - `./skills/mrcap-ui.md` → 供消费项目 AI 消费的规范 Skill
- 打 Git Tag（`vX.Y.Z`）前必须确认 `dist/` 与当前源码严格同步且通过 `npm run verify`。

### 质量底线与注释规范

- 禁止分期占位交付（不留 TODO 空壳组件或假样式）。
- 关键逻辑注释遵循「背景 + 设计意图 + 关键约束」三要素。
- 任何变更交付前必须跑通：`npm run typecheck`、`npm run test`、`npm run build`。
