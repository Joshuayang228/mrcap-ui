# 交互防呆与四态规范（Interaction Rules）

> 目的：让每一个控件在桌面与移动端都「点得准、不抖动、不误操作、反馈清晰」。

## 1. 表单与选择控件选型铁律

- **二值且立即生效** → 用 `Switch`（开关）。
- **多选 / 协议确认 / 随表单提交** → 用 `CheckboxField`（复选框）。
- **互斥选项 ≤ 4 项** → 优先用 `SegmentedControl` 或单选，**不强行折叠进下拉框**。
- **互斥选项 > 4 项或受窄宽限制** → 用 `SelectField`（Portal 主题化下拉）。
- **日期 / 整点时间** → 必须用 `DateField` / `TimeSelect`，禁止原生 `type="date"`。

## 2. 按钮主次与底栏配方

- **同一操作区最多一个实心主按钮**：主保存/确认用 `ActionButton variant="solid" tone="accent"`；次要/取消用 `variant="default"` 或 `variant="plain"`；危险动作显式传 `tone="danger"`。
- **编辑/详情卡片底栏**：左侧放危险删除动作，右侧放「取消（浅）+ 保存（实心）」。
- **零抖动铁律**：按钮、图标槽、列表行在 `hover`、`focus`、`active`、`busy`、`disabled` 状态切换时，**严禁改变宽高或引起周围元素位移**；异步提交必须使用 `busy` 锁定防止重复提交。

## 3. Hover / Tooltip 文案规范

- 统一使用 `Tooltip` + `Kbd`，禁止另造第二套悬浮提示样式。
- **只说「是什么 / 做什么」，不说「怎么操作」**：控制在 2~6 字短语（如 `刷新`、`关闭`、`导出 JSON`），禁止写操作教学长句。
- `IconButton` 的无障碍 `label` 若含动态长文本，必须显式传短 `title` 防原生提示溢出。

## 4. 浮层、弹窗与安全边界

- **应用内视觉边界完整**：确认与轻提示一律使用 `ModalShell` / `ConfirmPanel` / `ToastProvider`，禁止调用系统原生 `window.alert` / `window.confirm`。
- **防误关闭**：包含未保存输入或高风险不可逆操作的 `ModalShell`，必须显式传 `closeOnBackdrop={false}`（保存中同时 `closeOnEscape={false}`）。
- **移动端与触控兼容**：模态弹窗与底部浮条自动避让 `env(safe-area-inset-top / bottom)`；高频切换控件在窄屏保持舒适触控高度。
- **四态必全**：任何非静态页面交付前，必须完整验证 **正常态、空态、加载态、错误/失败态**（含重试恢复路径）。
