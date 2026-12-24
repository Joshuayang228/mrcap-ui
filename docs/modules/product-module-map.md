# 产品能力覆盖矩阵

本轮审计基于 mrcap-ui `731c4e3`，对照 OpenMigo `df940bae` 的调用场景。四项问题已在 mrcap-ui 修复并加入[回归测试](../../tests/components.test.tsx)。OpenMigo 的独立分栏实现已同步键盘调整。

## 六维覆盖

[注册表](../../src/registry/ui-component-registry.ts)的 55 项资产均有[展厅故事](../../src/registry/foundation-story-registry.ts)，其中 6 项稳定、49 项预览。每项只计入一个主要任务。按钮归表单，浮层归反馈，主题 Hook 归布局。这里统计注册资产，未单独登记的辅助导出、布局函数和 Token 不计入分母。

| 维度 | 资产 | 单测 | 浏览器 | 安装样张 | 真实产品 | 四项均未登记 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 导航 | 6 | 2 | 3 | 2 | 0 | 2 |
| 布局 | 9 | 4 | 1 | 1 | 0 | 5 |
| 数据展示 | 8 | 3 | 4 | 1 | 0 | 2 |
| 表单 | 14 | 9 | 7 | 5 | 5 | 4 |
| 反馈 | 13 | 7 | 4 | 6 | 1 | 2 |
| 移动端 | 5 | 5 | 5 | 3 | 0 | 0 |
| 合计 | 55 | 30 | 24 | 18 | 6 | 15 |

证据列可重叠，表示注册表中已登记的项目数。未登记不能推断为未实现或完全没有测试。例如 Slider 在组合测试中挂载，但未断言数值变化。浏览器测过高度也不能证明键盘交互通过。真实产品列只认逐项记录，OpenMigo 自有实现、英语学习项目整包接入和本地安装样张均不能代替。按[成熟度规则](../architecture.md)人工晋级，当前 6 项稳定证据见[SceneSpeak 设置页验收](../quality.md#scenespeak-设置页验收)。

## 成熟度与缺证分层

由[注册表统计函数](../../src/registry/ui-component-registry.ts)派生并在[注册表测试](../../tests/registry.test.ts)强制对齐，按晋级缺口分为四层，不把“已有导入”或“静态同名”等同于稳定：

| 分层 | 数量 | 判定口径 | 当前名单 / 下一优先动作 |
| --- | ---: | --- | --- |
| 已稳定（stable） | 6 | 单测、浏览器、真实产品三证齐全并已人工晋级 | ActionButton、ModalShell、SelectField、Switch、TextField、ThemePicker |
| 待补真实产品（needs-consumer） | 11 | 单测与浏览器已齐，仅缺真实产品逐项复核 | ActionSheet、BottomTabBar、Combobox、CommandPalette、DataTable、Drawer、FloatingActionButton、ListCell、MobileTopBar、ResizeHandle、ToastProvider |
| 待补本地证据（needs-local） | 23 | 已有单测、浏览器或安装样张中的部分记录，尚缺另一侧本地证据 | 优先补齐 FormField、SegmentedControl、DateField、DropdownMenu、PopoverSurface 等单测或浏览器缺口 |
| 四项均未登记（unverified） | 15 | 单测、浏览器、安装样张与真实产品均未登记 | 优先补齐 Button、IconButton、TimeSelect、TabStrip、ConfirmPanel、SurfaceCard 等高频原语 |

## 复现与修复顺序

以下在构建后的 ESM 包上用 React Testing Library 与 JSDOM 定向复现。优先级按触发错误操作、阻塞任务和替代入口安排。下表保留修复前的复现步骤和后续验收标准。

| 顺序 | 操作与结果 | 修复验收 |
| --- | --- | --- |
| 1 · 数据展示 | [DataTable](../../src/components/DataTable.tsx) 同时传入 onRowClick 并在单元格放编辑按钮。点一次按钮会触发编辑和行回调各一次。行本身无法聚焦。 | 内嵌按钮、链接及勾选框各自只执行自身操作，点普通区域仍触发行操作。保留表格语义，给行主操作提供可聚焦入口。 |
| 2 · 导航 | [CommandPalette](../../src/components/CommandPalette.tsx) 打开两条命令，按 ↓ 选第二条，保持搜索词不变并将 items 缩为第一条。选中数变为零，Enter 不执行。 | 列表变化时按 ID 保留选择，原项消失时回到有效项。验证重排、清空和重新填充，确保回车只执行当前可见选项。 |
| 3 · 布局 | [ResizeHandle](../../src/components/ResizeHandle.tsx) 竖向手柄可聚焦，按 → 后 onResize 调用为零。当前只绑定指针事件。 | 竖向分隔线响应左右键，横向响应上下键。验证调整结束回调、边界值和原指针拖动，尺寸限制由宿主提供。 |
| 4 · 反馈 | [Toast](../../src/components/Toast.tsx) 带 onClick 时，消息容器无法聚焦，唯一按钮是关闭。计时器会在鼠标悬停时暂停，键盘焦点没有同等处理。 | 提供可聚焦的消息操作，关闭不触发业务回调。焦点在通知内时暂停消失，离开后恢复，纯提示继续播报。 |

## 能力边界与下一轮验收

| 维度 | 现有基础与下一步 | 由产品负责 |
| --- | --- | --- |
| 导航 | TabStrip 已实现方向键、首尾跳转、关闭。补关闭当前项后的焦点和溢出回归，再验证命令菜单。 | 路由、历史栈、可用命令与权限 |
| 布局 | 列表详情已有响应式样张。分栏已验证键盘操作，继续测分栏拖动、缩放、长内容滚动。 | 工作区结构、宽度上下限、持久化与窗口联动 |
| 数据展示 | 媒体预览已有浏览器记录。表格已有行内操作验证，补空数据、窄屏横滚样张。 | 服务端排序、分页请求、列权限和行操作含义 |
| 表单 | TextField 和 SelectField 已有三种本地证据。优先补图标按钮名称与禁用、整点选择边界、日期输入错误恢复。 | 字段依赖、跨字段校验、跨午夜计算和保存策略 |
| 反馈 | 抽屉已有三种本地证据。通知已验证键盘激活，补重复确认和错误重试验证。 | 重试是否安全、业务撤销、危险操作授权 |
| 移动端 | 五项均有单测及浏览器记录。ActionSheet 和 FloatingActionButton 尚未进入安装样张。下一步验证软键盘、安全区和底栏避让。 | 系统返回键、原生权限、设备生命周期 |

移动端的登记覆盖最全面，仍需真机验证。布局证据最薄弱。「页面组合 → 工作区」已覆盖可调整分栏、表格行操作、命令查找与通知反馈，并沿用[独立消费流程](../quality.md)。样张数据和业务状态留在展厅。

## OpenMigo 对照

以下路径相对 OpenMigo 的 src，供复查调用场景。如需重复扫描双方导出重叠、仅一方组件、消费导入流向及静态行为信号分歧，可运行可选只读命令 `npm run audit:parity -- --foundation <foundation目录> --app-src <src目录>`（详见[质量总控](../quality.md#openmigo-双向对照命令可选只读)）；同名、静态未见差异或直接导入均不作为行为一致或稳定态证据。

- **2026-12-24 实测快照**：OpenMigo `2f4636a0` 的 `foundation` 共 35 个导出，对照本仓 `src/components` 65 个候选导出（其中正式注册 55 项），同名重叠 33 项（7 项静态信号差异、4 项 Props 差异、22 项静态未见差异），仅 OpenMigo 独有 `DiffViewer` 与 `DiffViewControls`；消费端直导快照为 SceneSpeak `32397da` 12 项注册资产、Ops 本地快照 22 项（切勿视作行为相同或稳定）。

- `components/AssetsPanel.tsx` 使用 TabStrip 切换视图，`components/CastPanel.tsx` 使用 ConfirmPanel 处理确认。可据此设计关闭、取消和焦点恢复场景。
- `App.tsx` 引用的是 `components/shell/ResizeHandle.tsx`。已复用其增量回调支持键盘调整。正式侧栏 E2E 覆盖瓷青 1280px 与曜石 960px。该实现独立于库，不计为包消费。
- `components/settings/CompanionSettingsContent.tsx` 使用两个 TimeSelect 表达勿扰起止时间。库提供 0–23 整点选择，通知调度应留在产品层。

## 资产归属

[注册表测试](../../tests/registry.test.ts)逐项核对以下归属及矩阵计数。新增资产或登记证据时同步维护。若只更新统计，仍需人工复核相应验收结论。

- 导航 TabStrip SegmentedControl WorkspaceToolMenu CommandPalette DropdownMenu ContextMenu
- 布局 PageHeader DetailHeader ScrollArea Divider ResizeHandle WorkspaceSubtoolbar useSurfaceTheme SurfaceCard Disclosure
- 数据展示 Badge Tag Avatar DataTable MediaGalleryCard MetricStrip ImageViewer ImagePreviewImage
- 表单 ThemePicker ActionButton Button IconButton TextField FormField CheckboxField Switch RadioGroup Slider SelectField Combobox DateField TimeSelect
- 反馈 EmptyState ErrorState InlineNotice ToastProvider ErrorBoundary Spinner Skeleton Progress ModalShell Drawer ConfirmPanel PopoverSurface Tooltip
- 移动端 MobileTopBar BottomTabBar ActionSheet ListCell FloatingActionButton
