type MrcapGateRuleId = 'raw-form-control' | 'raw-date-input' | 'textfield-title' | 'fieldset-margin-zero' | 'bare-ring' | 'bare-divide' | 'magic-z-index' | 'clipped-menu-section' | 'centered-state-wrapper' | 'scrollbar-width-thin' | 'no-left-accent-stripe' | 'no-system-dialog' | 'no-hardcoded-color' | 'no-100vh' | 'no-micro-font' | 'no-bare-aspect' | 'no-card-inner-scroll' | 'mobile-no-hover-only';
interface MrcapGateViolation {
    rule: MrcapGateRuleId;
    file: string;
    line: number;
    message: string;
}
interface MrcapGateOptions {
    /** 要扫描的组件目录（如 `src/components`） */
    srcDir: string;
    /** 可选：宿主 CSS 入口路径，用于检查不与 scrollbar-width: thin 冲突 */
    cssPath?: string;
    /** 路径片段排除列表（默认跳过 node_modules、foundation、playground） */
    excludePathSegments?: string[];
    /** 可选：跳过特定规则 */
    disabledRules?: MrcapGateRuleId[];
    /** 开启移动端严格模式（额外启用 mobile-no-hover-only 规则） */
    mobile?: boolean;
    /** 相对路径基准目录（默认 process.cwd()） */
    cwd?: string;
}
/**
 * 对消费项目的 React/TSX 组件源码执行 18 条零误报 TypeScript AST 防退化门禁。
 *
 * 背景：仅靠提示词无法保证 100% 遵守，确定性工程与视觉红线必须由 AST 门禁自动拦截。
 * 设计意图：返回纯数据结构 `MrcapGateViolation[]`，不绑定测试框架；移动端项目可传 `mobile: true` 启用无 hover 检查。
 * 关键约束：不依赖 React DOM，可在纯 Node 环境执行；`typescript` 作为可选 peerDependency。
 */
declare function auditMrcapUi(options: MrcapGateOptions): MrcapGateViolation[];
declare function formatMrcapGateViolations(violations: readonly MrcapGateViolation[]): string;

export { type MrcapGateOptions, type MrcapGateRuleId, type MrcapGateViolation, auditMrcapUi, formatMrcapGateViolations };
