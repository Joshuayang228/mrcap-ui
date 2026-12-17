# mrcap-ui

瓶盖先生（Mr. Cap）个人 App 工厂的前端 Foundation 组件库、语义设计 Token、TypeScript AST 防退化门禁与在线样式展厅，脱胎于开源桌面 AI 伙伴 **OpenMigo**（`my-agent`）长期打磨的界面体系。

## 特性

- **4 套正式语义主题 + 3 档字号**：`porcelain-blue`（瓷青 · 默认浅色）、`yao-stone`（曜石）、`song-smoke`（松烟）、`deep-plum`（绛紫），与 `sm` (14px) / `md` (15px) / `lg` (16px) 全局缩放。
- **54 个零业务耦合 2.0 成品 Foundation 组件（桌面 + 移动端全覆盖）**：涵盖按钮、表单、主题化下拉与可搜索 `Combobox`、日期/时间、模态框与移动端 `Drawer/BottomSheet`、`DropdownMenu`、`ContextMenu`、`CommandPalette`（`⌘K`）、全局 `Toast`、`ErrorBoundary`、`Avatar`、`RadioGroup`、`Slider`、`DataTable`、加载与进度、卡片与媒体预览，以及全套移动端组件（`MobileTopBar`、`BottomTabBar`、`ActionSheet`、`ListGroup`/`ListCell`、`FloatingActionButton`）。
- **6 份随包沉淀的 AI 设计与信息呈现规范**：`skills/mrcap-ui.md`、`info-architecture.md`、`design-taste.md`、`interaction-rules.md`、`mobile-guidelines.md`、`ui-audit-checklist.md`，并直接在展厅实时渲染。
- **Tailwind v4 零配置扫描**：`mrcap-ui/styles.css` 内置 `@source "./dist";`，消费项目一行 `@import` 开箱生效。
- **自带 AST 防退化门禁**：`mrcap-ui/gate` 导出 `auditMrcapUi()`，一行测试即可拦截原生表单、裸 `ring`/`divide`、魔法 `z-index` 等高频退化。

## 安装（Git Tag 依赖）

```json
{
  "dependencies": {
    "mrcap-ui": "github:Joshuayang228/mrcap-ui#v0.4.0"
  }
}
```

## 快速接入

```css
/* src/index.css */
@import "mrcap-ui/styles.css";
```

```tsx
// src/main.tsx
import { ToastProvider, ErrorBoundary, initMrcapRuntime } from 'mrcap-ui'

initMrcapRuntime()
```

## 本地开发与展厅

```bash
npm install
npm run dev              # 启动独立 Playground 样式展厅
npm run verify           # 类型检查 + 单元测试 + 库构建 + 展厅静态构建
```

## License

MIT
