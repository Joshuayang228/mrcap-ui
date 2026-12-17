type MrcapGateRuleId = 'raw-form-control' | 'raw-date-input' | 'textfield-title' | 'fieldset-margin-zero' | 'bare-ring' | 'bare-divide' | 'magic-z-index' | 'clipped-menu-section' | 'centered-state-wrapper' | 'scrollbar-width-thin';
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
    /** 相对路径基准目录（默认 process.cwd()） */
    cwd?: string;
}
/**
 * 对消费项目的 React/TSX 组件源码执行与 OpenMigo 对齐的 AST 防退化门禁。
 *
 * 背景：仅靠正则容易误伤注释与字符串，且此前 L2 门禁漏掉了大量 Tailwind v4 与浮层血坑规则。
 * 设计意图：返回纯数据结构 `MrcapGateViolation[]`，不强绑定 Vitest/Jest 版本，任意测试框架一行断言即可接入。
 * 关键约束：不依赖 React DOM，可在纯 Node 环境执行；`typescript` 作为可选 peerDependency。
 */
declare function auditMrcapUi(options: MrcapGateOptions): MrcapGateViolation[];
declare function formatMrcapGateViolations(violations: readonly MrcapGateViolation[]): string;

export { type MrcapGateOptions, type MrcapGateRuleId, type MrcapGateViolation, auditMrcapUi, formatMrcapGateViolations };
