# 移动端与 Capacitor App 设计与交互规范（Mobile Guidelines）

> 适用于所有面向手机浏览器、PWA 或 Capacitor（Android / iOS）的个人 App 项目。

## 1. 无 Hover 铁律（头号移动端翻车点）

- **手机端没有 hover**：严禁把编辑、删除、更多操作藏在 `opacity-0 group-hover:opacity-100` 里；移动端必须常驻可见入口（如 `ListCell` 右侧箭头/图标、或点击行后弹出 `ActionSheet`）。
- **用按压态替代悬停态**：交互反馈必须提供 `active:scale-95` 或 `active:bg-[var(--hover-overlay)]` 即时触感，而不是只写 `hover:*`。
- **禁用 WebView 廉价点击闪烁**：`mrcap-ui/styles.css` 已内置 `-webkit-tap-highlight-color: transparent` 与 `touch-action: manipulation`（消除双击缩放 300ms 延迟）。

## 2. 拇指热区与触控尺寸铁律

- **最小触控命中区 ≥ 44×44px**：所有可点击图标、导航项、列表行在手机端高度不得低于 `44px`（列表行 `ListCell` 推荐 `48px`，顶部栏 `MobileTopBar` `52px`，底部栏 `BottomTabBar` `56px`）。
- **高频动作下沉到拇指区**：新建、主切换、提交与核心导航优先放在屏幕下半区（`BottomTabBar`、`FloatingActionButton`、`Drawer side="bottom"`、`ActionSheet`），不把最高频操作塞在屏幕最左上角。
- **底部弹层优先于居中大弹窗**：移动端选择菜单、筛选器、二次确认优先使用 `ActionSheet` 或 `Drawer side="bottom"`，单手可轻松关闭。

### 尺寸与排版

视口宽度至多 639px 或主指针为粗指针时，输入框、选择器、分段控件、普通操作按钮和独立开关等使用触控下限。文本输入字号至少 16px。自定义图标按钮仍需传入 44px 尺寸，独立无标签复选框应由可点击的 label 扩大热区。

以包根目录 `styles.css` 的 `--mobile-*` 为准。热区下限独立于根字号，使用 min-height 允许文案撑高。安全区额外计算。

| 场景 | 变量后缀 | 默认 CSS px |
| --- | --- | --- |
| 返回、更多、开关命中区 | touch | 44 × 44 |
| 单行、带副标题行 | row、row-detail | 48、64 |
| 主按钮、操作菜单项 | button、action | 48、54 |
| 顶栏、底栏、悬浮按钮 | top、tabs、fab | 52、56、52 |
| 页面与卡片水平内边距、分组之间 | inset、section-gap | 16、24 |
| 组标题到卡片、主副标题之间 | group-gap、text-gap | 8、4 |

- 顶栏与菜单用 title，行标题用 body，右值用 control，副文案用 caption，脚注用 meta。紧凑列表文字行高 1.5，标题字重 600，行标题 500，辅助信息 400。
- 顶栏图标使用 `IconButton size={44}`，主要提交用 `ActionButton size="xl"`。列表默认无图标，同组图标保持一致。开关放在无 onClick 的 ListCell.trailing，独立开关可在父容器设置 `--switch-touch: var(--mobile-touch)`。
- 短动作使用 ActionSheet，取消单独成组。需确认的选择使用底部 Drawer，紧凑型 compact 最高 50%，half 为 55%，tall 为 82%。仅确认时提交，关闭丢弃临时选择。不可逆操作用 ModalShell 明示后果。仅局部画布预览使用 contained，父容器设置 relative。
- 设置页按功能分组，个人中心将身份卡和偏好分开。内容列表点击进入详情，详情页保留一个主要操作。编辑页把提交放在键盘可达处，搜索筛选页保留当前条件。空状态提供首次操作，异常状态保留输入并提供重试。

## 3. 视口、安全区与软键盘避坑

- **一律用 `100dvh`，禁止 `100vh`**：移动端浏览器地址栏伸缩会导致 `100vh` 底部被裁切；页面根容器必须使用 `h-dvh` / `min-h-dvh`。
- **必须声明 `viewport-fit=cover`**：在 `index.html` 中设置 `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`。
- **顶部与底部强制安全区避让**：
  - 顶栏使用 `MobileTopBar`（内置 `paddingTop: env(safe-area-inset-top)`）；
  - 底栏使用 `BottomTabBar`、悬浮按钮使用 `FloatingActionButton`、浮层使用 `ModalShell` / `Drawer` / `ToastProvider`（均已内置 `env(safe-area-inset-bottom)`）。
- **底部留白防遮挡**：页面有 `BottomTabBar` 或 `FloatingActionButton` 时，滚动内容区底部预留至少 `pb-20` 缓冲，防止最后一条列表被底栏压住。
- **输入框防 iOS 自动放大**：手机端输入框字号不小于 `16px`，避免 iOS Safari / WebView 聚焦时强制放大页面。

## 4. 单列阅读与信息降噪

- **一屏单列优先**：手机宽度（360px–430px）下默认单列流式排布，禁止强行塞入双栏或横向挤压超过 3 列的窄表格。
- **使用 `ListGroup` + `ListCell` 组织设置与菜单**：单层主题卡片 + 48px 最小行高 + 内缩轻分割线，右侧只放「当前值 + 右箭头」或「单一 `Switch`」，禁止把大段说明塞满每一行。
- **单滚动容器**：移动端页面保持单一纵向滚动流，使用 `overscroll-behavior: contain` 防止抽屉/弹窗内部滚动穿透到底层页面。

## 5. Capacitor Android / iOS 专项检查

- 下拉选择统一用 `mrcap-ui` 的 `SelectField`（已根治 Android WebView 原生 `<select>` 双三角箭头与文字贴顶）。
- 模态框与抽屉统一支持 `Escape` / 遮罩点击关闭，并在高风险编辑态关闭遮罩误触（`closeOnBackdrop={false}`）。
- 验收必须同时覆盖 **375px 窄屏（iPhone SE）** 与 **390px 标准屏（iPhone 14/15）**，确认零横向滚动条、零文字折行挤压、深浅主题均清晰可读。在展厅「基础组件 → 移动端」切换三档字号和热区标注，复核单行、双行与开关尺寸，检查选择后取消和提交两条路径。
