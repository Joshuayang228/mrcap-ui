# 质量总控

提交前运行 `npm run verify`。完整流程按顺序执行以下检查。

| 命令 | 检查范围 |
| --- | --- |
| `npm run typecheck` | 库、展厅和仓库内的测试类型 |
| `npm run test` | 组件行为、设计资产、注册表、AST 门禁等单元测试 |
| `npm run build` | 生成库与门禁的 ESM 和声明文件 |
| `npm run build:playground` | 展厅生产构建 |
| `npm run test:consumer` | 独立安装、类型解析、包出口、Tailwind 样式和生产包交互 |

## 独立消费端

[验证脚本](../tests/consumer/verify.mjs) 使用当前 dist 打包。单独调试时，先运行 `npm run build`，再运行 `npm run test:consumer`。

脚本在临时目录离线安装 npm tarball，链接本仓库已安装的 React、图标、类型与工具依赖。独立项目没有仓库路径别名，直接从公开出口导入组件和样式。它与展厅共用[阅读清单](../playground/src/PatternsView.tsx)，通过 Vite 和 Tailwind v4 构建，再用 JSDOM 挂载生产入口，运行[交互测试](../tests/consumer/interactions.mjs)。结束时清理临时目录。

此流程验证当前依赖版本下的本地安装。远端 Git Tag 安装、其他依赖版本和真实设备需另行验证。「安装样张」与「真实产品」分别记录证据，样张通过不会自动提升组件成熟度。

## 浏览器复核

展厅进入「页面组合」，在窄屏与桌面检查长标题、抽屉和触控区域。新增条目后搜索它，模拟加载失败并重试，确认搜索词和数据保留。编辑时按 Escape，检查继续编辑保留输入、放弃后焦点返回。切换「仅看未读」并检查空结果能否恢复。

### 主从布局回归

在宽屏选中第二条记录，确认详情同步且未打开编辑抽屉。缩窄样张后从列表进入详情，再返回并检查焦点。关闭「显示笔记」应隐藏「精简预览」。搜索「季节」后关闭「搜索笔记」应进入空态，恢复默认设置应按原搜索词找到书目。自动测试模拟容器宽度变化，实际布局另在浏览器检查。

## SceneSpeak 设置页验收

2026-12-19，SceneSpeak `64ee6e7` 的 `src/components/Modals.tsx → SettingsModal`，使用 mrcap-ui `7bc7322` 的本地 npm 包。使用隔离目录、独立数据和产品自带场景地图，复用已安装的宿主依赖，运行 TypeScript、Vite 生产构建与 Express 服务。没有改动产品源码或原工作区依赖。以下首批 5 项证据限定于 Web 设置页，未调用模型服务，未验证 Android 真机。

2026-12-24，SceneSpeak `32397da`（依赖 `mrcap-ui v0.9.0`）独立复跑 `npm run test:visual`（4 通过、2 按配置跳过；本仓展厅视觉回归 9/9 通过），完成实际设置页 `ThemePicker` 核验：按 Enter 选曜石、点击瓷青，确认唯一按下态、标题不折与触屏高度。

| 组件 | 产品证据 | 复核动作与预期 |
| --- | --- | --- |
| ActionButton | SceneSpeak 64ee6e7 设置页 · 取消还原、保存后刷新 | 1280px 取消后重开保持原值，375px 保存后弹窗关闭，刷新读取新值。 |
| TextField | SceneSpeak 64ee6e7 设置页 · 模型名称编辑、取消与回读 | 修改模型名称，取消回到原值。再次编辑并保存，刷新后仍显示输入值。 |
| SelectField | SceneSpeak 64ee6e7 设置页 · 学习语种切换与回读 | 英语起始，Enter 打开、向下选择日语、Enter 确认。窄屏点击选择日语并保存，刷新后仍为日语。 |
| Switch | SceneSpeak 64ee6e7 设置页 · 推荐理由开关和首页联动 | 空格关闭后取消，重新打开仍勾选。点击关闭并保存，首页隐藏推荐理由，刷新仍关闭。 |
| ModalShell | SceneSpeak 64ee6e7 设置页 · 逐层退出并恢复入口焦点 | 语种列表打开时第一次 Esc 仅关闭列表，第二次退出设置。桌面焦点回到设置按钮，375px 弹窗内容无横向溢出。 |
| ThemePicker | SceneSpeak 32397da 设置页 · Enter 选曜石、点击瓷青、唯一按下态与触屏高度 | 实际设置页按 Enter 选曜石，点击瓷青，核验唯一按下态、标题不折和触屏高度，SceneSpeak 视觉回归 4 通过（2 按配置跳过）、本仓视觉回归 9/9 通过。 |

### 消费版本与限制

项目清单指定 v0.2.0，锁文件指向 `043fe93`，本地安装显示 v0.1.0。上述结论来自当前包在产品源码上的独立验证，不代表已发布或产品已升级。产品的 11 项核心测试通过，另 1 项 Foundation 门禁因 11 处旧字号失败，涉及 ExpressionCard（6）、Modals（2）、SettingsFields（1）和 VoiceCoachModal（2）。在完成上述交互验收后，另在临时副本将 11.5、12.5、13.5px 试换为 caption、control、body（包括门禁未报告的共享样式字符串），产品测试 12/12 与生产构建通过。正式升级前仍需逐处核对字号语义和界面。

### 后续晋级

对照注册表逐项复核交互单测、浏览器行为和真实产品操作。记录产品版本、包来源、入口、动作与可观察结果。在注册表中显式设置 stable，并同步本页证据和能力矩阵。注册表测试校验稳定项的证据、缺证分层和统计，不能替代人工判断。

## OpenMigo 双向对照命令（可选只读）

需要核对 OpenMigo 与 `mrcap-ui` 的组件重叠、独有导出及消费导入流向时，在本仓库运行可选只读命令（不纳入 `npm run verify`，不依赖默认私有路径）：

```sh
npm run audit:parity -- --foundation <OpenMigo的src/components/foundation目录> --app-src <OpenMigo的src目录>
npm run audit:parity -- --foundation <foundation目录> --app-src <src目录> --json
```

命令仅通过 TypeScript AST 只读扫描，输出相对路径报告，覆盖四类信息：

1. **导出集合**：双方同名重叠、仅 `mrcap-ui` 导出、仅 OpenMigo `foundation` 导出。
2. **消费导入分流**：区分直导 `mrcap-ui`、导入本地 `foundation`、混用双源，以及 `foundation` 外同名本地实现（如 `components/shell/ResizeHandle`）。
3. **同名与行为分歧初筛**：比对 Props 与静态交互信号（Portal、原生 `<select>` 与 `sr-only`、`combobox`/`dialog` 语义、Escape/方向键、焦点控制、滚动锁、触控变量），将重叠组件分为「实现/信号分歧」「Props 差异」「静态签名接近（未验证运行态）」。
4. **实证边界**：同名或静态签名接近不代表运行态行为一致；**直接导入 `mrcap-ui` 不代表组件稳定**，仍须按上文流程完成单测、浏览器与真实产品逐项复核后再人工晋级。

### 实测对照基线（2026-12-24）

- **OpenMigo `2f4636a0`**：扫描 `src/components/foundation` 共 35 个导出；对照本仓 `src/components` 65 个候选导出（非全部公开注册，正式注册资产 55 项），双方同名重叠 33 项，仅 OpenMigo 独有 2 项（`DiffViewer`、`DiffViewControls`）。33 项同名重叠中：按优先级互斥计数，7 项存在交互信号差异，另有 4 项存在 Props 差异，22 项静态未见差异。单独的 `data-foundation` 标记差异不计入交互差异。**静态未见差异不代表运行态行为相同**，迁移或复用前仍须做运行态行为核验。
- **消费端直导快照**：SceneSpeak `32397da` 直导 14 个符号，其中 12 项已注册。Ops 本地快照 `ed93068` 直导 27 个符号，其中 22 项已注册。直接导入仅表示依赖关系，不计为行为一致或 `stable` 证据。

### 桌面尺寸抽查

使用上述 OpenMigo 快照和本仓组件源码，分别加载各项目本地构建的 CSS，在 Chromium 1080 × 820、瓷青、标准字号下隔离渲染。下表为可见控件的高度 / 字号，单位为 CSS px。下拉框测量可见触发器，排除隐藏的表单节点。

| 控件 | OpenMigo | UI 默认区域 | UI 紧凑表单 |
| --- | --- | --- | --- |
| ActionButton 默认 | 26.25 / 11 | 30 / 12 | 30 / 11 |
| ActionButton sm | 26.25 / 11 | 26.25 / 11 | 26.25 / 11 |
| ActionButton md | 30 / 11 | 30 / 12 | 30 / 11 |
| TextField outlined + h-8 | 30 / 12 | 30 / 12 | 30 / 12 |
| SelectField 无额外样式 | 33.75 / 11.25 | 30 / 12 | 30 / 12 |

OpenMigo 按钮默认取 sm，UI 取 md。复用工具栏时显式指定 sm，复用中号设置按钮时使用 md 和 `foundation-compact-form`。下拉框的默认尺寸仍有差异。这里只测量所列样例，不推断各产品页面的最终布局或键盘行为。

### 七组件行为对照与实证修复（2026-12-25）

对照 OpenMigo `src/components/foundation/{ActionButton,IconButton,ModalShell,PopoverSurface,SelectField}.tsx` 与本仓对应 7 个导出组件，逐项区分有意保留差异与实证缺陷（不改变已发布默认尺寸、紧凑模式、44px 触控与成熟度等级）：

| 组件 | 有意保留差异（不回退） | 实证缺陷与修复 / 回归测试 |
| --- | --- | --- |
| `ActionButton` | 默认 `size="md"`、`lg`/`xl` 档位、`busy`/`busyLabel`、语义字阶与紧凑/44px 触控契约 | `busy` 态补 `aria-busy`，补默认非提交、显式提交与尺寸属性回归测试 |
| `IconButton` | `size={44}` 绑定 `--mobile-touch`、`active` 触屏按压反馈 | 无实现回退；补无障碍名称、`title` 覆盖、固定尺寸、44px 触控与禁用态测试 |
| `ModalShell` | 弹层栈逐层 Escape、Tab 焦点陷阱、多弹窗滚动锁、安全区内边距与嵌套层级提权 | 修复 `useOverlay` 在子节点含 `autoFocus` 时误捕内部节点导致关闭失焦（用 `committedOpenRef` 防并发废弃渲染污染、`strictFocusRef` 保 React `StrictMode` 下内部聚焦不丢失），及 Tab 陷阱跳过带 `tabIndex` 的 `:disabled` 元素 |
| `ConfirmDialog` | 语义字阶与默认 `md` 按钮（保护已发布尺寸与触控区） | 继承 `ModalShell` 焦点归还修复；补禁用确认、危险语义与遮罩/Escape 保护测试 |
| `PopoverSurface` | 接入 `useOverlay` 防止嵌套弹窗内 Escape 穿透并自动提权至 `--z-overlay-select` | 修复未透传 `OverlayParent` 导致嵌套子菜单或内部 `SelectField` 丢失层级提权与栈序，并清理冗余 `useEffect` 依赖 |
| `FloatingMenuItem` | `--type-caption` / `--type-meta` 语义字阶与桌面紧凑行高 | 仅对 `FloatingMenuItem` 补充 `data-foundation="floating-menu-item"` 与 `@media (pointer: coarse)` 44px 触控下限（不改变细指针桌面高度）；补单测与 Playwright 触屏/桌面高度断言 |
| `SelectField` | 可见 `combobox` + `sr-only <select>` + Portal `listbox`、`<optgroup disabled>`、表单 `reset`、异步刷新；**收起态首次 `↓` 仅展开并定位当前值**（遵循 WAI-ARIA Select-Only Combobox，避免闭态盲改表单值并兼容既有设置页交互；展开后再按 `↓` 跳过禁用项、`Enter` 确认）；`onFocus`/`onBlur`/`onKeyDown` 保留在原生 `<select>` 不把按钮事件强转为 `HTMLSelectElement` 避免 `currentTarget.value`/`options` 失真；`data-testid` 仍保留在 `<select>` 以兼容既有 `selectOption` 宿主测试 | 修复 `aria-describedby`/`aria-labelledby`/`aria-invalid`/`aria-required`/`title`/`tabIndex`/`autoFocus` 未转发到可见触发器，阻断 Portal 浮层 `mousedown` 冒泡防误关父 `PopoverSurface`，并改为捕获阶段监听外部点击使父弹层内空白点击可正常收起下拉 |

最终复跑 `npm run verify` 通过，含类型检查、55 项单测、生产打包、展厅构建与独立消费端离线安装。展厅浏览器测试 12 项全部通过，未修改截图基准。未新增产品实接记录，成熟度维持不变。

使用 Chromium 隔离渲染同一组按钮、选择器、菜单与嵌套确认框，分别对照 OpenMigo 2f4636a0、UI 625a495 和本轮实现。1080px 桌面与 340px 触屏各采集初始、展开菜单、展开下拉、二级确认四个状态。UI 前后 8 组中 7 组 PNG 完全一致，触屏菜单项从 29.25px 增至 44px，桌面保持 29.25px。两层弹窗内加入自动聚焦输入框后，连续两次 Escape 在旧版丢失入口焦点，新版回到入口按钮。

下拉样例中，英语与日语之间有禁用项。OpenMigo 收起时按 ↓ 再按 Enter 选中日语。UI 收起时首次 ↓ 先展开并定位当前项，Enter 保持英语。先按 Enter 展开，再按 ↓ 和 Enter 可跳过禁用项选中日语。此处保留现有组合框交互。

## 页面视觉回归

修改组件、字号、间距、主题或布局后，在 Windows 上运行以下独立检查。使用锁定版本的 Playwright Chromium 和系统中文字体，其他系统的字体栅格化可能不同。

```sh
npm ci
npx playwright install chromium
npm run test:visual
```

覆盖展厅四个一级视图及深色大字号，共 15 张。版本徽标单独比对 package.json，截图中的粉色遮罩用于排除版本文字。另查导航高度、内容横向溢出和偏好按钮尺寸。

基准位于 `tests/visual/baseline`，三组视口为 desktop 1080×820、narrow 340×820、touch 390×820，DPR 均为 1。常规检查只读基准，差异图见 `test-results/`。先核对原图、实际图与差异图。确认设计改动后，在刚构建的产物上运行 `npx playwright test --project=narrow --update-snapshots=changed`，按需替换项目名。新增截图使用 `--update-snapshots=missing`。逐张检查 Git 变更并重跑常规检查，避免把无关变化写入基准。
截图记录指定视口内的状态。新增长页面或内部滚动容器时，需显式滚到目标内容再截图，首屏通过无法证明下方布局正确。
