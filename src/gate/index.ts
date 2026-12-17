import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import ts from 'typescript'

export type MrcapGateRuleId =
  | 'raw-form-control'
  | 'raw-date-input'
  | 'textfield-title'
  | 'fieldset-margin-zero'
  | 'bare-ring'
  | 'bare-divide'
  | 'magic-z-index'
  | 'clipped-menu-section'
  | 'centered-state-wrapper'
  | 'scrollbar-width-thin'

export interface MrcapGateViolation {
  rule: MrcapGateRuleId
  file: string
  line: number
  message: string
}

export interface MrcapGateOptions {
  /** 要扫描的组件目录（如 `src/components`） */
  srcDir: string
  /** 可选：宿主 CSS 入口路径，用于检查不与 scrollbar-width: thin 冲突 */
  cssPath?: string
  /** 路径片段排除列表（默认跳过 node_modules、foundation、playground） */
  excludePathSegments?: string[]
  /** 可选：跳过特定规则 */
  disabledRules?: MrcapGateRuleId[]
  /** 相对路径基准目录（默认 process.cwd()） */
  cwd?: string
}

const DEFAULT_EXCLUDES = ['node_modules', 'foundation', 'playground']
const ALLOWED_RAW_INPUT_TYPES = new Set(['file', 'range', 'color', 'checkbox', 'radio'])
const EXPLICIT_RING_COLOR =
  /\bring-(?:\[[^\]]+\]|(?:transparent|current|inherit|white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)\b)/
const EXPLICIT_DIVIDE_COLOR =
  /\bdivide-(?:\[[^\]]+\]|(?:transparent|current|inherit|white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)\b)/

function collectTsxFiles(dir: string, excludes: string[], out: string[] = []): string[] {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir)) {
    if (excludes.includes(entry)) continue
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      collectTsxFiles(full, excludes, out)
    } else if (entry.endsWith('.tsx')) {
      out.push(full)
    }
  }
  return out
}

function getStringAttr(
  node: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
  ast: ts.SourceFile,
  attrName: string,
): string | undefined {
  for (const prop of node.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.name.getText(ast) === attrName && prop.initializer) {
      if (ts.isStringLiteral(prop.initializer)) return prop.initializer.text
      if (ts.isJsxExpression(prop.initializer) && prop.initializer.expression) {
        return prop.initializer.expression.getText(ast)
      }
    }
  }
  return undefined
}

function hasAttr(
  node: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
  ast: ts.SourceFile,
  attrName: string,
): boolean {
  return node.attributes.properties.some(
    (prop) => ts.isJsxAttribute(prop) && prop.name.getText(ast) === attrName,
  )
}

/**
 * 对消费项目的 React/TSX 组件源码执行与 OpenMigo 对齐的 AST 防退化门禁。
 *
 * 背景：仅靠正则容易误伤注释与字符串，且此前 L2 门禁漏掉了大量 Tailwind v4 与浮层血坑规则。
 * 设计意图：返回纯数据结构 `MrcapGateViolation[]`，不强绑定 Vitest/Jest 版本，任意测试框架一行断言即可接入。
 * 关键约束：不依赖 React DOM，可在纯 Node 环境执行；`typescript` 作为可选 peerDependency。
 */
export function auditMrcapUi(options: MrcapGateOptions): MrcapGateViolation[] {
  const cwd = options.cwd ?? process.cwd()
  const srcRoot = resolve(cwd, options.srcDir)
  const excludes = options.excludePathSegments ?? DEFAULT_EXCLUDES
  const disabled = new Set(options.disabledRules ?? [])
  const violations: MrcapGateViolation[] = []

  const files = collectTsxFiles(srcRoot, excludes)

  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    const rel = relative(cwd, file).replaceAll('\\', '/')
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

    const push = (rule: MrcapGateRuleId, node: ts.Node, message: string) => {
      if (disabled.has(rule)) return
      const { line } = ast.getLineAndCharacterOfPosition(node.getStart(ast))
      violations.push({ rule, file: rel, line: line + 1, message })
    }

    const visit = (node: ts.Node, insideClippedSection: boolean) => {
      let nextClipped = insideClippedSection

      if (ts.isJsxElement(node)) {
        const openTag = node.openingElement.tagName.getText(ast)
        const openCls = getStringAttr(node.openingElement, ast, 'className') ?? ''
        if (openTag === 'section' && openCls.includes('overflow-hidden')) {
          nextClipped = true
        }
      }

      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(ast)
        const cls = getStringAttr(node, ast, 'className') ?? ''

        // 1. 禁止原生未主题化表单控件
        if (tag === 'select' || tag === 'textarea') {
          push('raw-form-control', node, `禁止手写原生 <${tag}>，请使用 mrcap-ui 的 SelectField / TextField`)
        } else if (tag === 'input') {
          const typeVal = (getStringAttr(node, ast, 'type') ?? 'text').replace(/^['"`]|['"`]$/g, '')
          if (typeVal === 'date') {
            push('raw-date-input', node, '禁止使用原生 <input type="date">，请使用 mrcap-ui 的 DateField')
          } else if (!ALLOWED_RAW_INPUT_TYPES.has(typeVal)) {
            push('raw-form-control', node, `禁止手写原生 <input type="${typeVal}">，请使用 mrcap-ui 的 TextField`)
          }
        }

        // 2. 禁止 TextField type="date" 或绑定 title
        if (tag === 'TextField') {
          const typeVal = (getStringAttr(node, ast, 'type') ?? '').replace(/^['"`]|['"`]$/g, '')
          if (typeVal === 'date') {
            push('raw-date-input', node, '禁止 <TextField type="date">，请使用 mrcap-ui 的 DateField')
          }
          if (hasAttr(node, ast, 'title')) {
            push('textfield-title', node, '<TextField> 禁止绑定 title={...}（防止悬停弹出超长原生 tooltip）')
          }
        }

        // 3. 禁止 <fieldset className="... m-0 ...">
        if (tag === 'fieldset' && /(?:^|['"`\s])m-0(?:$|['"`\s])/.test(cls)) {
          push('fieldset-margin-zero', node, '<fieldset> 禁止携带 m-0（会覆写 Tailwind v4 零权重 space-y-* 区块间距）')
        }

        // 4. 禁止不带颜色的裸 ring-1/2/4/8
        if (/\bring-(?:1|2|4|8)\b/.test(cls) && !EXPLICIT_RING_COLOR.test(cls)) {
          push('bare-ring', node, '禁止不带显式颜色类的裸 ring-1/2/4/8（Tailwind v4 默认 currentColor 黑框）')
        }

        // 5. 禁止不带颜色的裸 divide-y / divide-x
        if (/\bdivide-[xy]\b/.test(cls) && !EXPLICIT_DIVIDE_COLOR.test(cls)) {
          push('bare-divide', node, '禁止不带显式颜色类的裸 divide-y / divide-x（须显式写 divide-[var(--border-subtle)]）')
        }

        // 6. 禁止魔法 z-[N] (N>=10) 与裸 z-30/40/50
        for (const match of cls.matchAll(/\bz-\[(\d+)\]/g)) {
          if (Number(match[1]) >= 10) {
            push('magic-z-index', node, `禁止手写魔法层级 ${match[0]}，请使用 Z_INDEX 或 var(--z-*) 阶梯`)
          }
        }
        for (const match of cls.matchAll(/\bz-(?:30|40|50)\b/g)) {
          push('magic-z-index', node, `禁止手写裸层级 ${match[0]}，请使用 Z_INDEX 或 var(--z-*) 阶梯`)
        }

        // 7. 禁止 overflow-hidden 的 <section> 内部嵌套 role="menu"
        const roleAttr = getStringAttr(node, ast, 'role') ?? ''
        if (insideClippedSection && roleAttr.includes('menu')) {
          push('clipped-menu-section', node, '禁止在 overflow-hidden 的 <section> 内嵌套 role="menu"（会裁剪下拉菜单）')
        }

        // 8. 禁止 EmptyState / ErrorState 外层包居中大留白容器
        if (tag === 'EmptyState' || tag === 'ErrorState') {
          const parent = ts.isJsxOpeningElement(node) ? node.parent?.parent : node.parent
          if (parent && ts.isJsxElement(parent)) {
            const parentCls = getStringAttr(parent.openingElement, ast, 'className') ?? ''
            if (
              parentCls.includes('items-center') &&
              parentCls.includes('justify-center') &&
              /\bp-(6|8|10|12)\b/.test(parentCls)
            ) {
              push(
                'centered-state-wrapper',
                parent.openingElement,
                `<${tag}> 外层禁止包裹居中大留白容器，应直接放入内容区全宽贴顶展示`,
              )
            }
          }
        }
      }

      ts.forEachChild(node, (child) => visit(child, nextClipped))
    }

    visit(ast, false)
  }

  // 9. 检查宿主 CSS 禁止与 scrollbar-width: thin 冲突
  if (options.cssPath && !disabled.has('scrollbar-width-thin')) {
    const cssFull = resolve(cwd, options.cssPath)
    if (existsSync(cssFull)) {
      const css = readFileSync(cssFull, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      if (/scrollbar-width\s*:\s*thin/i.test(css)) {
        violations.push({
          rule: 'scrollbar-width-thin',
          file: relative(cwd, cssFull).replaceAll('\\', '/'),
          line: 1,
          message: '禁止写入 scrollbar-width: thin（Chromium 121+ 会忽略全局 ::-webkit-scrollbar 隐形细滚动条）',
        })
      }
    }
  }

  return violations
}

export function formatMrcapGateViolations(violations: readonly MrcapGateViolation[]): string {
  return violations.map((v) => `[${v.rule}] ${v.file}:${v.line} — ${v.message}`).join('\n')
}
