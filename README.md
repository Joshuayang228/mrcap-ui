# mrcap-ui

瓶盖先生（Mr. Cap）个人 App 工厂的前端 Foundation 组件库、语义设计 Token、TypeScript AST 防退化门禁与在线样式展厅，脱胎于开源桌面 AI 伙伴 **OpenMigo**（`my-agent`）长期打磨的界面体系。

## 特性

- **4 套正式语义主题 + 3 档字号**：`porcelain-blue`（瓷青 · 默认浅色）、`yao-stone`（曜石）、`song-smoke`（松烟）、`deep-plum`（绛紫），与 `sm` (14px) / `md` (15px) / `lg` (16px) 全局缩放。
- **55 个零业务耦合 2.0 成品 Foundation 组件（桌面 + 移动端全覆盖）**：涵盖按钮、表单、主题化下拉与可搜索 `Combobox`、日期/时间、模态框与移动端 `Drawer/BottomSheet`、`DropdownMenu`、`ContextMenu`、`CommandPalette`（`⌘K`）、全局 `Toast`、`ErrorBoundary`、`Avatar`、`RadioGroup`、`Slider`、`DataTable`、加载与进度、卡片与媒体预览，以及全套移动端组件（`MobileTopBar`、`BottomTabBar`、`ActionSheet`、`ListGroup`/`ListCell`、`FloatingActionButton`）。
- **4 份零重叠 AI 设计与前端规范 + 活体正反可视化对照**：`visual-and-info.md`、`interaction-and-state.md`、`mobile-guidelines.md`、`audit-and-gates.md`（由薄路由 `skills/mrcap-ui.md` 统一索引），展厅顶部提供可交互「❌ 反例 vs ✅ 正例」对照与一键复制。
- **Tailwind v4 零配置扫描**：`mrcap-ui/styles.css` 内置 `@source "./dist";`，消费项目一行 `@import` 开箱生效。
- **自带 AST 防退化门禁**：`mrcap-ui/gate` 导出 `auditMrcapUi()`，一行测试即可拦截原生表单、裸 `ring`/`divide`、魔法 `z-index` 等高频退化。

## 安装（Git Tag 依赖）

```json
{
  "dependencies": {
    "mrcap-ui": "github:Joshuayang228/mrcap-ui#v0.9.0"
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

[查看六维能力矩阵、已知交互问题与业务边界](docs/modules/product-module-map.md)

当前主分支已有 6 项稳定组件，分别为 ActionButton、TextField、SelectField、Switch、ModalShell 和 ThemePicker。详见[真实产品验收记录](docs/quality.md#scenespeak-设置页验收)。

## 本地开发与展厅

```bash
npm install
npm run dev              # 启动独立 Playground 样式展厅
npm run verify           # 类型检查、单元测试、库与展厅构建、独立消费端验证
npm run test:consumer    # 单独验证已有 dist，修改源码后先执行 npm run build
```

打开展厅的「页面组合」，在宽屏联动浏览清单与详情，缩窄后体验底部导航和逐级返回。还可以试用分组设置、抽屉编辑、放弃确认和加载失败重试。进入「工作区」可用左右键调整分栏，按住 Shift 微调。用「查找书目」定位记录后，可从通知直接编辑。示例数据只在当前页面保留。详见[消费端验证说明](docs/quality.md)。

## License

MIT
