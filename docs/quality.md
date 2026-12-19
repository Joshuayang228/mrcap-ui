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
