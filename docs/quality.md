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

2026-12-19，SceneSpeak `64ee6e7` 的 `src/components/Modals.tsx → SettingsModal`，使用 mrcap-ui `7bc7322` 的本地 npm 包。使用隔离目录、独立数据和产品自带场景地图，复用已安装的宿主依赖，运行 TypeScript、Vite 生产构建与 Express 服务。没有改动产品源码或原工作区依赖。以下证据限定于 Web 设置页，未调用模型服务，未验证 Android 真机。

| 组件 | 产品证据 | 复核动作与预期 |
| --- | --- | --- |
| ActionButton | SceneSpeak 64ee6e7 设置页 · 取消还原、保存后刷新 | 1280px 取消后重开保持原值，375px 保存后弹窗关闭，刷新读取新值。 |
| TextField | SceneSpeak 64ee6e7 设置页 · 模型名称编辑、取消与回读 | 修改模型名称，取消回到原值。再次编辑并保存，刷新后仍显示输入值。 |
| SelectField | SceneSpeak 64ee6e7 设置页 · 学习语种切换与回读 | 英语起始，Enter 打开、向下选择日语、Enter 确认。窄屏点击选择日语并保存，刷新后仍为日语。 |
| Switch | SceneSpeak 64ee6e7 设置页 · 推荐理由开关和首页联动 | 空格关闭后取消，重新打开仍勾选。点击关闭并保存，首页隐藏推荐理由，刷新仍关闭。 |
| ModalShell | SceneSpeak 64ee6e7 设置页 · 逐层退出并恢复入口焦点 | 语种列表打开时第一次 Esc 仅关闭列表，第二次退出设置。桌面焦点回到设置按钮，375px 弹窗内容无横向溢出。 |

### 消费版本与限制

项目清单指定 v0.2.0，锁文件指向 `043fe93`，本地安装显示 v0.1.0。上述结论来自当前包在产品源码上的独立验证，不代表已发布或产品已升级。产品的 11 项核心测试通过，另 1 项 Foundation 门禁因 11 处旧字号失败，涉及 ExpressionCard（6）、Modals（2）、SettingsFields（1）和 VoiceCoachModal（2）。在完成上述交互验收后，另在临时副本将 11.5、12.5、13.5px 试换为 caption、control、body（包括门禁未报告的共享样式字符串），产品测试 12/12 与生产构建通过。正式升级前仍需逐处核对字号语义和界面。

### 后续晋级

对照注册表逐项复核交互单测、浏览器行为和真实产品操作。记录产品版本、包来源、入口、动作与可观察结果。在注册表中显式设置 stable，并同步本页证据和能力矩阵。注册表测试校验稳定项的证据和统计，不能替代人工判断。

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
