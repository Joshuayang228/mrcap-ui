# 4. 上线审计清单与 18 条 AST 机器硬红线（Audit & Gates）

> 适用于：新页面上线前、大改版收口前，或界面感觉「乱/丑/别扭」时的系统化体检。

## 1. 18 条机器拦截硬红线（`mrcap-ui/gate` 自动卡死）

运行 `auditMrcapUi({ srcDir: 'src/components', cssPath: 'src/index.css', mobile: true })`，必须 **0 违规**：

| 规则 ID | 拦截对象（❌ 禁止） | 正确写法（✅ 替换） |
|---|---|---|
| `raw-form-control` | 业务层裸 `<input>` / `<textarea>` / `<select>` | 复用 `TextField` / `SelectField` / `Combobox` |
| `raw-date-input` | 原生 `type="date"` | 复用 `DateField` |
| `textfield-title` | `<TextField title={...}>` | 删除 `title`，防止超长原生黑框 tooltip |
| `fieldset-margin-zero` | `<fieldset className="... m-0 ...">` | 移除 `m-0`（防吃掉 Tailwind v4 `space-y-*`） |
| `bare-ring` | 不带颜色的裸 `ring-1/2/4/8` | 显式写颜色，如 `ring-1 ring-[var(--border-color)]` |
| `bare-divide` | 不带颜色的裸 `divide-y` / `divide-x` | 显式写颜色，如 `divide-y divide-[var(--border-subtle)]` |
| `magic-z-index` | 魔法 `z-[999]` 或裸 `z-30/40/50` | 使用 `Z_INDEX` 或 `z-[var(--z-modal)]` 阶梯 |
| `clipped-menu-section` | `overflow-hidden` 的 `<section>` 内嵌 `role="menu"` | 改用 Portal 菜单（`DropdownMenu` / `PopoverSurface`） |
| `centered-state-wrapper` | `EmptyState` / `ErrorState` 外套 `items-center justify-center p-8` | 直接放入共享内容区全宽贴顶展示 |
| `scrollbar-width-thin` | CSS 写 `scrollbar-width: thin` | 删除它，继承全局 6px 悬停隐形滚动条 |
| `no-left-accent-stripe` | 卡片/列表行写 `border-l-2/4/8` 粗左竖条 | 用底色、字重和留白建立层级 |
| `no-system-dialog` | 调用 `window.alert()` / `confirm()` / `prompt()` | 复用 `ModalShell` / `ConfirmDialog` / `ToastProvider` |
| `no-hardcoded-color` | JSX 写 `bg-[#...]` / `text-[#...]` / `border-[#...]` | 使用语义 CSS 变量（`var(--accent)` 等） |
| `no-100vh` | 写 `h-screen` / `min-h-screen` / `100vh` | 改用 `h-dvh` / `min-h-dvh` / `100dvh` |
| `no-micro-font` | 极小或小数像素字号工具类，宿主 CSS 重写 11.5px、12.5px | 使用 `--type-meta`、`--type-label`、`--type-hint` 等字阶 |
| `no-bare-aspect` | 手写裸 `aspect-[...]` | 复用 `MEDIA_FRAME_PRESETS` / `mediaFrameStyle()` |
| `no-card-inner-scroll` | `SurfaceCard` 内再套 `max-h-[...] overflow-y-auto` | 保持外栏唯一滚动，或用展开其余 N 项 |
| `mobile-no-hover-only` | 移动端用 `opacity-0 group-hover:opacity-100` 藏按钮 | 传 `mobile: true` 拦截，移动端操作入口必须常驻可见 |

## 2. 16 项上线人工/AI 巡检清单

### 视觉与信息（6 项）
- [ ] 一屏一重心、主标题唯一、无复述型副标题与说明书废话（已过「删掉检验」）。
- [ ] 单层白卡无多层灰白套框，无左侧粗色条标状态，指标条与表格无竖线。
- [ ] 颜色无硬编码、无多套竞争强调色，正文对比度 ≥ 4.5:1。
- [ ] 双栏工作台各列唯一滚动，无白卡内抢滚轮；同级左边界误差 ≤ 2px。
- [ ] 六态数据诚实呈现（无失败误显 `0 条`），折叠区不隐藏异常。
- [ ] 瓷青（浅）与曜石（深，桌面端含原生系统标题栏同步）及多断点（`1440 / 768 / 390 / 320px` + `200%` 缩放）下无横向溢出、无孤立 2 字断尾，无字号倒挂，正式页无实验/路径泄漏。

### 交互与状态（6 项）
- [ ] hover / focus / busy / disabled 位移 ≤ 1px，隐藏操作预留槽位，无悬停重影。
- [ ] 提交/删除按钮带 `busy` 锁防重复提交，文案含动作与后果（无孤立「确定」）；弹窗内联危险确认须原地替换单底栏（0px 高度跳动、无双「取消」与双实心主按钮冲突）。
- [ ] 控件选型正确（开关/复选/分段/下拉/日期），高风险与有输入弹窗禁点遮罩误关。
- [ ] 首次配置闭环：测试直读未保存值、测试通过前禁保存、改字段令旧验证失效。
- [ ] 切换/删除会话走唯一重置原语，全局监听无过期闭包，迟到响应与异步水合不覆盖编辑态。
- [ ] 键盘 Tab/Esc 与中文 IME 回车保护正常。

### 移动端专项（4 项，仅移动端/响应式适用）
- [ ] 无 `group-hover` 藏关键操作，触控热区 ≥ 44px 且有按压态反馈。
- [ ] 根容器用 `100dvh` 禁 `100vh`，已声明 `viewport-fit=cover` 与顶/底安全区避让。
- [ ] 滚动区底部预留 `pb-20` 防被底栏/FAB 遮挡，输入框字号 ≥ 16px 防 iOS 放大。
- [ ] 375px / 390px 窄屏单列阅读零横向溢出。

## 3. 标准审计报告格式与交付底线

```text
现状盘点：页面/组件、异步点、危险操作
逐项审计：通过 / 不通过 / 不适用 + 文件:行号 + 证据
已修复：现象 + 违反条款 + 改法 + 验证结果
遗留决策：需产品拍板项 + 建议方案
```

- 不用「感觉更好看了」作为结论，必须给出代码、数值或交互验证证据；一次只修一类问题并立即复验；不留 TODO 空壳或假按钮。
