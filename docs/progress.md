# mrcap-ui 进展账本

## 进展总览

| 阶段 | 状态 | 一句话 | 文档 |
|------|------|--------|------|
| S0 项目冷启动与施工合同 | ✅ 完成 | 按 L2 `code-project` 完成骨架初始化、三边 MD5 扫描与 `v0.1.0` 施工合同 | [v0.1.0 施工合同](requirements/mrcap-ui-v0.1.0-contract.md) |
| S1 核心库平移与扶正（39 组件 + Token + Gate） | ✅ 完成 | 31 平移（含三边修复）+ 8 扶正 + AST 门禁 + AI Skill，`typecheck` / `test` / `build` 全绿 | [v0.1.0 施工合同](requirements/mrcap-ui-v0.1.0-contract.md) |
| S2 独立 Playground 展厅与静态构建 | ✅ 完成 | 4 主题 + 3 字号 + 9 分组交互展厅，`build:playground` 纯静态构建通过 | [v0.1.0 施工合同](requirements/mrcap-ui-v0.1.0-contract.md) |
| S3 `英语学习` 真实消费试点 | ✅ 完成 | 移除本地 `foundation/` 副本切至 `mrcap-ui`，`tsc` + `vitest`（12/12 含 AST 门禁）+ `vite build` 全绿 | [v0.1.0 施工合同](requirements/mrcap-ui-v0.1.0-contract.md) |
| S4 GitHub 开源发版（`v0.1.0`）与 L2 模板收口 | ✅ 完成 | 推送 `Joshuayang228/mrcap-ui` 打 `v0.1.0` Tag，完成远端安装复验与 L2 模板归档提示 | [v0.1.0 施工合同](requirements/mrcap-ui-v0.1.0-contract.md) |
| S5 设计规范与门禁 | ✅ 完成 | v0.5.0 至 v0.6.1 | [规范](../skills/mrcap-ui.md) |
| S6 移动端设计系统 | v0.7.0 | 尺寸、组件、交互展厅与回归测试 | [移动端指南](../skills/mobile-guidelines.md) |
| S7 独立安装验证与页面组合 | v0.7.0 | 阅读清单样张与本地打包回归 | [质量总控](quality.md) |

---

## 流水记录

### 2026-12-25 OpenMigo 七组件行为对照与实证修复

- **【完成】** 对照 OpenMigo 与 `mrcap-ui` 七组件（`ActionButton`、`IconButton`、`ConfirmDialog`、`ModalShell`、`FloatingMenuItem`、`PopoverSurface`、`SelectField`），区分有意保留的尺寸/触控/弹层栈/宿主差异与实证缺陷，完成 5 处定向修复：`ActionButton` `busy` 补 `aria-busy`；`overlay.ts` 以 `committedOpenRef` + `strictFocusRef` 修复 `ModalShell` 含 `autoFocus` 子节点在并发渲染及 `StrictMode` 下的聚焦与归焦时序，并令 Tab 陷阱跳过 `:disabled`；`PopoverSurface` 透传 `OverlayParent` 修复嵌套子菜单/下拉栈序与提权；`FloatingMenuItem` 仅在 `@media (pointer: coarse)` 补 44px 触控下限（桌面紧凑高度不变）；`SelectField` 转发 `FormField` 无障碍属性至可见触发器、保留原生 `<select>` 的 `onFocus`/`onBlur`/`onKeyDown` 真实事件契约与收起态首次 `↓` 定位当前值行为，并阻断 Portal 浮层 `mousedown` 冒泡兼捕获阶段监听外部点击。
- **【完成】** 在 `tests/components.test.tsx` 与 `tests/visual/pages.spec.ts` 新增七组件可持续交互及触屏/桌面高度回归用例（单测 55/55、Playwright 12/12），同步更新 `docs/quality.md`；保持已发布尺寸契约、默认档位、44px 触控、截图基准与注册表成熟度（无新真实产品证据不晋级）不变。

### 2026-12-24 组件成熟度实证与 OpenMigo 只读对照

- **【完成】** 复核 55 项注册资产并晋级 `ThemePicker` 为 `stable`（稳定 5 → 6，预览 50 → 49），依据 SceneSpeak `32397da`（依赖 `mrcap-ui v0.9.0`）设置页 `tests/visual/pages.spec.ts` 独立复跑结果（4 通过、2 按配置跳过；本仓展厅视觉回归 9/9 通过），覆盖 Enter 选曜石、点击瓷青、唯一按下态、标题不折与触屏高度，同步更新 README、单测与展厅浏览器回归。
- **【完成】** 在注册表新增 `getComponentEvidenceTier` / `getComponentRegistrySummary`，将 55 项显式分层为已稳定 6、待补真实产品 11、待补本地证据 23、四项均未登记 15，并纳入 `tests/registry.test.ts` 与[能力覆盖矩阵](modules/product-module-map.md)强校验。
- **【完成】** 交付可选只读双向对照命令 `scripts/openmigo-parity.mjs`（`npm run audit:parity -- --foundation <dir> --app-src <dir>`，遍历跳过软链与目录连接点防循环）及隔离夹具单测 `tests/openmigo-parity.test.ts`，并补齐 2026-12-24 实测对照基线：OpenMigo `2f4636a0` `foundation` 35 导出、与本仓 `src/components` 65 候选导出（55 注册）同名 33 项（7 信号差异、4 Props 差异、22 静态未见差异）、仅 `DiffViewer` 与 `DiffViewControls` 独有；SceneSpeak `32397da` 直导 12 项、Ops 本地快照 22 项（均不等同于行为相同或稳定）。

### v0.9.0 主题选择器

- 将 OpenMigo 双色色样、主题名、说明与选中标记收进受控组件 `ThemePicker`。详版标题顶对齐，紧凑版随可用宽度切换列数，粗指针按钮至少 44px。应用继续负责预览、保存与取消。
- 新增受控切换和表单回归用例。展厅 15 张既有截图的差异仅位于组件计数，注册资产由 54 增至 55。

### 2026-12-19

- SceneSpeak 设置页完成 5 项组件验收，逐项登记稳定状态。消费项目原始依赖未升级，字号门禁迁移见[质量总控](quality.md#scenespeak-设置页验收)。

- 修复数据表格行内误触、命令候选变化失选、分栏键盘调整及通知键盘操作。新增「页面组合 → 工作区」，用安装后的生产包联测四项交互。

- [六维能力审计](modules/product-module-map.md)覆盖 54 项注册资产。定向复现表格行操作、命令选择、分栏键盘调整及通知操作问题，加入资产归属与证据统计校验。

- 阅读清单增加宽屏主从联动、窄屏分级导航、分组偏好与恢复默认。ListCell 支持 current，消费测试覆盖宽度切换、返回焦点和搜索范围。

- 新增「页面组合」阅读清单与显示设置。独立消费项目安装本地 tarball，在生产构建中检查搜索、失败重试、编辑与未保存草稿。组件验收记录分别展示安装样张与真实产品证据。

- **【完成】** 新增四主题文字对比度页。加深瓷青和松烟辅助文字，调整松烟和绛紫强调文字，保留品牌色。新增组件验收记录与独立故事注册表，按分组检查覆盖与导出一致性。10 个分组、20 个样张覆盖 54 项资产。浏览器验证嵌套弹层逐层关闭、工具菜单焦点恢复和媒体卡片预览。

- **【完成】** v0.7 开发版首轮修复涵盖表单重置与键盘选择、嵌套浮层 Esc 与焦点、滚动锁、通用控件触控尺寸、语义字号、受限存储与展厅偏好恢复。门禁遇到无效路径或零 TSX 文件时抛错。27 项测试与双构建通过，仅扫描 dist 可生成两侧抽屉边框。
- **【坑】** OpenMigo 独立挂载真实组件后也复现下拉 Escape 连关父窗和禁用组失效，已记入其待办。两边 SelectField 实现不同，正式页面尚未同步调整。

- **【决策】** OpenMigo 与 mrcap-ui 均可根据实际问题演进。共享问题分别复现、适配和验收，产品专属逻辑留在宿主。见[设计系统架构](architecture.md)和[迭代路线](requirements/roadmap.md)。

- **【完成】** v0.5.0 至 v0.6.1 已合并设计规范、18 条 AST 规则与五级字号检查。后续展厅加入层级遮挡演示。
- **【决策】** 移动端命中区使用独立 CSS px 下限，文本延续五级字号，允许列表内容撑高。规范见 [移动端指南](../skills/mobile-guidelines.md)。
- **【完成】** 在移动端分组加入双宽度画布、热区与图标切换、字号样张、三档抽屉。抽屉选择在确认后生效。

### 2026-12-18

- **【决策】** 确立 `mrcap-ui` 作为个人 App 工厂的前端 Foundation 中台包，落户 `积核/项目/个人项目/mrcap-ui`，独立 GitHub 仓库 `Joshuayang228/mrcap-ui`，采用 Git Tag 依赖模式消费。
- **【完成】** 三边 MD5 扫描合入 `英语学习` 的 `SelectField`（combobox + sr-only select 根治双三角箭头）、`ModalShell` safe-area、`SegmentedControl` 移动端热区与 `tokens.css` 输入框底色修复。
- **【完成】** 完成 39 组件、`styles.css`（含 Tailwind v4 `@source "./dist";`）、`runtime.ts`、`mrcap-ui/gate` 9 条 AST 门禁、独立 Playground 展厅与全量单测。
- **【完成】** `英语学习` 试点迁移通过全量 `typecheck`、`vitest`（含 `auditMrcapUi`）与生产构建。
- **【完成】** `v0.2.0` 甩掉 1.0 裸默认妥协（`TextField`/`ActionButton`/`Button`/`CheckboxField`/`Badge` 全面升级 2.0 成品默认态），`英语学习` 平滑升级验证通过。
- **【完成】** `v0.3.0` 扩充至 49 组件（新增 `DropdownMenu`/`Combobox`/`ContextMenu`/`CommandPalette`/`ResizeHandle`/`Drawer`/`Avatar`/`RadioGroup`/`Slider`/`DataTable`）与 5 份完整 AI 设计规范并在展厅实时渲染。
- **【完成】** `v0.4.0` 补齐移动端套件（`MobileTopBar`/`BottomTabBar`/`ActionSheet`/`ListGroup`/`ListCell`/`FloatingActionButton`）、第 6 份 `mobile-guidelines.md` 规范与展厅 390px 手机画布实景预览，全量 54 组件验收通过。
