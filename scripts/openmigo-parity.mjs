import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_UI_SRC = resolve(REPO_ROOT, 'src')
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '__tests__'])
const TEST_FILE_RE = /\.(?:test|spec)\.[cm]?[jt]sx?$/i
const COMPONENT_OR_HOOK_RE = /^(?:[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*|use[A-Z][A-Za-z0-9]*)$/
const SIGNAL_LABELS = {
  portal: 'Portal',
  nativeSelect: '原生<select>',
  srOnlySelect: '隐藏<select>(sr-only)',
  comboboxRole: 'combobox/listbox',
  dialogRole: 'dialog语义',
  escapeKey: 'Escape处理',
  arrowKeys: '方向键处理',
  focusControl: '焦点控制',
  scrollLock: '滚动锁',
  touchTokens: '触控/安全区',
  forwardRef: 'forwardRef',
  dataFoundation: 'data-foundation',
}

function toPosix(p) {
  return p.split(sep).join('/')
}

function isInsideDir(targetPath, parentDir) {
  const rel = relative(parentDir, targetPath)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1 ')
}

/**
 * 递归收集源码目录中的 `.ts` / `.tsx` 文件（排除 `.d.ts`、构建产物与软链/目录连接点）。
 *
 * 背景：外部仓库可能包含指向父目录或外部路径的软链 / Windows 目录连接点，盲目 `statSync` 会死循环或越界。
 * 设计意图：统一用 `lstatSync` 先跳过符号链接与目录连接点，并用 `realpathSync` 集合兜底去重，防止任何路径循环。
 * 关键约束：默认排除测试文件与 `node_modules` / `dist` / `.git` / `__tests__`，保持只读。
 */
export function collectSourceFiles(dir, options = {}) {
  const {
    skipDir = null,
    includeTests = false,
    fsOps = { readdirSync, lstatSync, realpathSync },
  } = options
  const out = []
  const visitedDirs = new Set([fsOps.realpathSync(dir)])
  const walk = (current) => {
    for (const entry of fsOps.readdirSync(current)) {
      if (SKIP_DIRS.has(entry)) continue
      const full = join(current, entry)
      if (skipDir && isInsideDir(full, skipDir)) continue
      const lstat = fsOps.lstatSync(full)
      // 跳过软链与 Windows 目录连接点，防止循环遍历或越出扫描目录。
      if (lstat.isSymbolicLink()) continue
      if (lstat.isDirectory()) {
        const real = fsOps.realpathSync(full)
        if (visitedDirs.has(real)) continue
        visitedDirs.add(real)
        walk(full)
      } else if (lstat.isFile() && /\.(?:ts|tsx)$/.test(entry) && !entry.endsWith('.d.ts')) {
        if (!includeTests && TEST_FILE_RE.test(entry)) continue
        out.push(full)
      }
    }
  }
  walk(dir)
  return out.sort()
}

function parseAst(filePath, source) {
  const kind = filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  return ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, kind)
}

function resolveModuleFile(fromFile, specifier) {
  const cleanSpec = specifier.replace(/\.(?:m?js|jsx)$/, '')
  const base = resolve(dirname(fromFile), cleanSpec)
  const candidates = [
    resolve(dirname(fromFile), specifier),
    base,
    `${base}.tsx`,
    `${base}.ts`,
    join(base, 'index.tsx'),
    join(base, 'index.ts'),
  ]
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue
    const lstat = lstatSync(candidate)
    if (!lstat.isSymbolicLink() && lstat.isFile()) return candidate
  }
  return null
}

function hasExportModifier(node) {
  return Boolean(ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword))
}

function hasDefaultModifier(node) {
  return Boolean(ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword))
}

function collectTypeMemberNames(typeNode, ast, target) {
  if (!typeNode) return
  if (ts.isTypeLiteralNode(typeNode)) {
    for (const member of typeNode.members) {
      if ((ts.isPropertySignature(member) || ts.isMethodSignature(member)) && member.name) {
        const name = member.name.getText(ast).replace(/^['"]|['"]$/g, '')
        if (name) target.add(name)
      }
    }
  } else if (ts.isIntersectionTypeNode(typeNode) || ts.isUnionTypeNode(typeNode)) {
    for (const part of typeNode.types) collectTypeMemberNames(part, ast, target)
  } else if (ts.isParenthesizedTypeNode(typeNode)) {
    collectTypeMemberNames(typeNode.type, ast, target)
  }
}

function collectDestructuredParamProps(params, ast, target) {
  const first = params?.[0]
  if (!first || !ts.isObjectBindingPattern(first.name)) return
  for (const el of first.name.elements) {
    if (el.dotDotDotToken) continue
    const keyNode = el.propertyName ?? el.name
    if (ts.isIdentifier(keyNode) || ts.isStringLiteral(keyNode)) {
      target.add(keyNode.text)
    }
  }
}

function extractPropsFromFile(ast, symbolName) {
  const props = new Set()
  const propsTypeName = `${symbolName}Props`
  for (const stmt of ast.statements) {
    if (ts.isInterfaceDeclaration(stmt) && stmt.name.text === propsTypeName) {
      for (const member of stmt.members) {
        if ((ts.isPropertySignature(member) || ts.isMethodSignature(member)) && member.name) {
          props.add(member.name.getText(ast).replace(/^['"]|['"]$/g, ''))
        }
      }
    } else if (ts.isTypeAliasDeclaration(stmt) && stmt.name.text === propsTypeName) {
      collectTypeMemberNames(stmt.type, ast, props)
    } else if (ts.isFunctionDeclaration(stmt) && stmt.name?.text === symbolName) {
      collectDestructuredParamProps(stmt.parameters, ast, props)
    } else if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name) || decl.name.text !== symbolName || !decl.initializer) continue
        let fn = decl.initializer
        if (ts.isCallExpression(fn) && fn.arguments.length > 0) fn = fn.arguments[0]
        if (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) {
          collectDestructuredParamProps(fn.parameters, ast, props)
        }
      }
    }
  }
  return [...props].sort()
}

/**
 * 提取单个组件源文件的静态结构与交互信号。
 *
 * 背景：同名组件在不同仓库中的实现可能截然不同（如 Portal combobox vs 原生 select）。
 * 设计意图：仅收集高区分度的静态信号用于发现已存在的实现分歧，不以此推断运行态行为一致。
 * 关键约束：先剥离注释再检测文本特征，避免注释词汇触发误判。
 */
function extractSignals(source, ast) {
  const clean = stripComments(source)
  const signals = {
    portal: /\bcreatePortal\b/.test(clean),
    nativeSelect: false,
    srOnlySelect: false,
    comboboxRole: false,
    dialogRole: false,
    escapeKey: /['"`]Escape['"`]/.test(clean),
    arrowKeys: /['"`]Arrow(?:Up|Down|Left|Right)['"`]/.test(clean),
    focusControl: /\.focus\s*\(|\bactiveElement\b/.test(clean),
    scrollLock: /\b(?:lockBodyScroll|pushOverlay)\b|body\.style\.overflow/.test(clean),
    touchTokens: /--mobile-(?:touch|row|button)|safe-area-inset|pointer:\s*coarse/.test(clean),
    forwardRef: /\bforwardRef\b/.test(clean),
    dataFoundation: /\bdata-foundation\b/.test(clean),
  }

  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(ast)
      let cls = ''
      let role = ''
      let hasAriaModal = false
      for (const attr of node.attributes.properties) {
        if (!ts.isJsxAttribute(attr)) continue
        const name = attr.name.getText(ast)
        const val = attr.initializer
          ? ts.isStringLiteral(attr.initializer)
            ? attr.initializer.text
            : attr.initializer.getText(ast)
          : ''
        if (name === 'className') cls = val
        if (name === 'role') role = val
        if (name === 'aria-modal') hasAriaModal = true
      }
      if (tag === 'select') {
        signals.nativeSelect = true
        if (/\bsr-only\b/.test(cls)) signals.srOnlySelect = true
      }
      if (/\b(?:combobox|listbox)\b/.test(role)) signals.comboboxRole = true
      if (/\b(?:dialog|alertdialog)\b/.test(role) || hasAriaModal) signals.dialogRole = true
    }
    ts.forEachChild(node, visit)
  }
  visit(ast)
  return signals
}

function extractDirectExports(filePath, ast) {
  const symbols = new Set()
  for (const stmt of ast.statements) {
    if (ts.isFunctionDeclaration(stmt) && hasExportModifier(stmt)) {
      if (stmt.name && COMPONENT_OR_HOOK_RE.test(stmt.name.text)) {
        symbols.add(stmt.name.text)
      } else if (hasDefaultModifier(stmt)) {
        const stem = basename(filePath, extname(filePath))
        if (COMPONENT_OR_HOOK_RE.test(stem)) symbols.add(stem)
      }
    } else if (ts.isClassDeclaration(stmt) && hasExportModifier(stmt) && stmt.name) {
      if (COMPONENT_OR_HOOK_RE.test(stmt.name.text)) symbols.add(stmt.name.text)
    } else if (ts.isVariableStatement(stmt) && hasExportModifier(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && COMPONENT_OR_HOOK_RE.test(decl.name.text)) {
          symbols.add(decl.name.text)
        }
      }
    } else if (ts.isExportDeclaration(stmt) && !stmt.moduleSpecifier && !stmt.isTypeOnly && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
      for (const el of stmt.exportClause.elements) {
        if (el.isTypeOnly) continue
        if (COMPONENT_OR_HOOK_RE.test(el.name.text)) symbols.add(el.name.text)
      }
    } else if (ts.isExportAssignment(stmt) && !stmt.isExportEquals) {
      const stem = basename(filePath, extname(filePath))
      if (COMPONENT_OR_HOOK_RE.test(stem)) symbols.add(stem)
    }
  }
  return [...symbols]
}

/**
 * 扫描组件目录（mrcap-ui/src/components 或 OpenMigo foundation）并建立导出目录。
 *
 * 背景：组件可能直接从单文件导出，也可能通过 index.ts 聚合重导出。
 * 设计意图：先索引所有实现文件的直接导出，再解析 barrel 重导出以归属到真实定义文件。
 * 关键约束：仅做只读 AST 扫描，返回路径统一转为相对路径。
 */
function buildComponentCatalog(dir, relBase) {
  const files = collectSourceFiles(dir)
  const fileData = new Map()
  const catalog = new Map()

  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    const ast = parseAst(file, source)
    const direct = extractDirectExports(file, ast)
    const signals = extractSignals(source, ast)
    fileData.set(file, { ast, direct, signals })
    for (const name of direct) {
      catalog.set(name, {
        name,
        file: toPosix(relative(relBase, file)),
        props: extractPropsFromFile(ast, name),
        signals,
      })
    }
  }

  for (const file of files) {
    const { ast } = fileData.get(file)
    for (const stmt of ast.statements) {
      if (!ts.isExportDeclaration(stmt) || stmt.isTypeOnly || !stmt.moduleSpecifier) continue
      if (!ts.isStringLiteral(stmt.moduleSpecifier)) continue
      const target = resolveModuleFile(file, stmt.moduleSpecifier.text)
      if (!target || !fileData.has(target)) continue
      const targetData = fileData.get(target)
      if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          if (el.isTypeOnly) continue
          const exportedName = el.name.text
          const localName = el.propertyName?.text ?? exportedName
          if (!COMPONENT_OR_HOOK_RE.test(exportedName) || catalog.has(exportedName)) continue
          catalog.set(exportedName, {
            name: exportedName,
            file: toPosix(relative(relBase, target)),
            props: extractPropsFromFile(targetData.ast, localName),
            signals: targetData.signals,
          })
        }
      }
    }
  }
  return catalog
}

/**
 * 静态读取 mrcap-ui 注册表中的登记资产与人工审核成熟度。
 *
 * 背景：对照命令不应依赖先执行 build，也不应使用动态求值执行外部脚本。
 * 设计意图：用 TS AST 解析 ui-component-registry.ts 中的 assets 与 reviews 声明。
 * 关键约束：缺失注册表文件（如精简测试夹具）时返回空映射，由组件导出目录兜底。
 */
function readRegistryMeta(uiSrcDir) {
  const file = resolve(uiSrcDir, 'registry/ui-component-registry.ts')
  const meta = new Map()
  if (!existsSync(file)) return meta
  const source = readFileSync(file, 'utf8')
  const ast = parseAst(file, source)
  const unitSet = new Set()
  const fixtureSet = new Set()
  const reviewMap = new Map()

  const readStringSet = (init, out) => {
    if (!ts.isNewExpression(init) || !init.arguments?.length) return
    const first = init.arguments[0]
    if (!ts.isArrayLiteralExpression(first)) return
    for (const el of first.elements) {
      if (ts.isStringLiteral(el)) out.add(el.text)
    }
  }

  for (const stmt of ast.statements) {
    if (!ts.isVariableStatement(stmt)) continue
    for (const decl of stmt.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || !decl.initializer) continue
      const varName = decl.name.text
      if (varName === 'unitCoverage') readStringSet(decl.initializer, unitSet)
      if (varName === 'fixtureCoverage') readStringSet(decl.initializer, fixtureSet)
      if (varName === 'assets') {
        let expr = decl.initializer
        while (ts.isSatisfiesExpression(expr) || ts.isAsExpression(expr)) expr = expr.expression
        if (ts.isArrayLiteralExpression(expr)) {
          for (const el of expr.elements) {
            if (!ts.isObjectLiteralExpression(el)) continue
            for (const prop of el.properties) {
              if (ts.isPropertyAssignment(prop) && prop.name.getText(ast) === 'exportName' && ts.isStringLiteral(prop.initializer)) {
                meta.set(prop.initializer.text, { registered: true, maturity: 'preview' })
              }
            }
          }
        }
      }
      if (varName === 'reviews' && ts.isObjectLiteralExpression(decl.initializer)) {
        for (const prop of decl.initializer.properties) {
          if (!ts.isPropertyAssignment(prop) || !ts.isObjectLiteralExpression(prop.initializer)) continue
          const name = prop.name.getText(ast).replace(/^['"]|['"]$/g, '')
          const entry = { maturity: 'preview', hasBrowser: false, hasConsumer: false }
          for (const field of prop.initializer.properties) {
            if (!ts.isPropertyAssignment(field)) continue
            const key = field.name.getText(ast)
            if (key === 'maturity' && ts.isStringLiteral(field.initializer)) entry.maturity = field.initializer.text
            if (key === 'browser') entry.hasBrowser = true
            if (key === 'consumer') entry.hasConsumer = true
          }
          reviewMap.set(name, entry)
        }
      }
    }
  }

  for (const [name, info] of meta.entries()) {
    const rev = reviewMap.get(name)
    meta.set(name, {
      registered: true,
      maturity: rev?.maturity ?? info.maturity,
      hasUnit: unitSet.has(name),
      hasBrowser: Boolean(rev?.hasBrowser),
      hasFixture: fixtureSet.has(name),
      hasConsumer: Boolean(rev?.hasConsumer),
    })
  }
  return meta
}

function addImportUsage(map, symbol, fileRel, specifier) {
  let entry = map.get(symbol)
  if (!entry) {
    entry = { symbol, files: new Set(), specifiers: new Set() }
    map.set(symbol, entry)
  }
  entry.files.add(fileRel)
  entry.specifiers.add(specifier)
}

function serializeUsageMap(map) {
  return [...map.values()]
    .map((entry) => ({
      symbol: entry.symbol,
      fileCount: entry.files.size,
      files: [...entry.files].sort(),
      specifiers: [...entry.specifiers].sort(),
    }))
    .sort((a, b) => a.symbol.localeCompare(b.symbol))
}

function extractImportedSymbols(stmt, specifier) {
  const names = []
  if (ts.isImportDeclaration(stmt)) {
    const clause = stmt.importClause
    if (!clause) return [{ name: specifier, kind: 'side-effect' }]
    if (clause.isTypeOnly) return []
    if (clause.name) names.push({ name: clause.name.text, kind: 'default' })
    if (clause.namedBindings) {
      if (ts.isNamespaceImport(clause.namedBindings)) {
        names.push({ name: `* as ${clause.namedBindings.name.text}`, kind: 'namespace' })
      } else if (ts.isNamedImports(clause.namedBindings)) {
        for (const el of clause.namedBindings.elements) {
          if (el.isTypeOnly) continue
          names.push({ name: el.propertyName?.text ?? el.name.text, kind: 'named' })
        }
      }
    }
  } else if (ts.isExportDeclaration(stmt) && !stmt.isTypeOnly && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
    for (const el of stmt.exportClause.elements) {
      if (el.isTypeOnly) continue
      names.push({ name: el.propertyName?.text ?? el.name.text, kind: 'reexport' })
    }
  }
  return names
}

function isFoundationAlias(specifier, foundationRelFromApp) {
  if (!foundationRelFromApp || foundationRelFromApp.startsWith('..')) return false
  const clean = specifier.replace(/^(?:@|~)\//, '')
  if (clean === specifier) return false
  return clean === foundationRelFromApp || clean.startsWith(`${foundationRelFromApp}/`)
}

/**
 * 扫描应用源码目录的消费导入路径，区分 mrcap-ui 直导、本地 foundation 导入与仓内同名独立实现。
 *
 * 背景：仅看 package.json 无法知道业务代码到底导入了共享包、本地旧原语还是独立同名文件。
 * 设计意图：跳过 foundation 目录本身与测试文件，聚焦运行时消费面的真实导入流向。
 * 关键约束：记录的全部路径均为相对 --app-src 的 POSIX 路径，不输出绝对路径。
 */
function scanConsumerImports(appSrcDir, foundationDir, mrcapSymbols) {
  const files = collectSourceFiles(appSrcDir, { skipDir: foundationDir, includeTests: false })
  const foundationRelFromApp = toPosix(relative(appSrcDir, foundationDir))
  const directMrcapUi = new Map()
  const directMrcapUiSubpaths = new Map()
  const localFoundation = new Map()
  const localOutsideFoundation = new Map()

  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    const ast = parseAst(file, source)
    const fileRel = toPosix(relative(appSrcDir, file))

    for (const stmt of ast.statements) {
      if (!ts.isImportDeclaration(stmt) && !ts.isExportDeclaration(stmt)) continue
      if (!stmt.moduleSpecifier || !ts.isStringLiteral(stmt.moduleSpecifier)) continue
      const specifier = stmt.moduleSpecifier.text
      const imported = extractImportedSymbols(stmt, specifier)
      if (!imported.length) continue

      if (specifier === 'mrcap-ui') {
        for (const item of imported) addImportUsage(directMrcapUi, item.name, fileRel, specifier)
        continue
      }
      if (specifier.startsWith('mrcap-ui/')) {
        for (const item of imported) addImportUsage(directMrcapUiSubpaths, item.name, fileRel, specifier)
        continue
      }

      const isRelative = specifier.startsWith('.')
      const resolved = isRelative ? resolveModuleFile(file, specifier) : null
      const resolvedBase = isRelative ? resolve(dirname(file), specifier) : null
      const pointsToFoundation =
        (resolved && isInsideDir(resolved, foundationDir)) ||
        (resolvedBase && isInsideDir(resolvedBase, foundationDir)) ||
        isFoundationAlias(specifier, foundationRelFromApp)

      if (pointsToFoundation) {
        for (const item of imported) {
          if (item.kind === 'side-effect') continue
          addImportUsage(localFoundation, item.name, fileRel, specifier)
        }
        continue
      }

      if (isRelative || specifier.startsWith('@/') || specifier.startsWith('~/')) {
        for (const item of imported) {
          if (mrcapSymbols.has(item.name)) {
            addImportUsage(localOutsideFoundation, item.name, fileRel, specifier)
          }
        }
      }
    }
  }

  return {
    scannedFileCount: files.length,
    directMrcapUi: serializeUsageMap(directMrcapUi),
    directMrcapUiSubpaths: serializeUsageMap(directMrcapUiSubpaths),
    localFoundation: serializeUsageMap(localFoundation),
    localOutsideFoundation: serializeUsageMap(localOutsideFoundation),
  }
}

function compareOverlapItem(name, uiItem, omItem, meta, importLookup) {
  const signalDiffs = []
  for (const [key, label] of Object.entries(SIGNAL_LABELS)) {
    const a = Boolean(uiItem.signals[key])
    const b = Boolean(omItem.signals[key])
    if (a !== b) {
      signalDiffs.push({
        signal: key,
        label,
        mrcapUi: a,
        openMigo: b,
      })
    }
  }

  const uiProps = new Set(uiItem.props)
  const omProps = new Set(omItem.props)
  const sharedProps = uiItem.props.filter((p) => omProps.has(p))
  const onlyMrcapUiProps = uiItem.props.filter((p) => !omProps.has(p))
  const onlyOpenMigoProps = omItem.props.filter((p) => !uiProps.has(p))

  const behavioralSignalsDiffer = signalDiffs.some((d) => d.signal !== 'dataFoundation')
  let parityStatus = 'static-surface-aligned-unverified'
  if (behavioralSignalsDiffer) {
    parityStatus = 'diverged-implementation'
  } else if (onlyMrcapUiProps.length > 0 || onlyOpenMigoProps.length > 0) {
    parityStatus = 'props-diff-needs-runtime-check'
  }

  const directCount = importLookup.direct.get(name)?.fileCount ?? 0
  const localCount = importLookup.local.get(name)?.fileCount ?? 0
  const outsideCount = importLookup.outside.get(name)?.fileCount ?? 0
  let consumerChannel = 'unused-in-app-src'
  if (directCount > 0 && localCount > 0) consumerChannel = 'mixed-import'
  else if (directCount > 0) consumerChannel = 'direct-mrcap-ui'
  else if (localCount > 0) consumerChannel = 'local-foundation'
  else if (outsideCount > 0) consumerChannel = 'local-outside-foundation'

  return {
    name,
    registered: Boolean(meta?.registered),
    maturity: meta?.maturity ?? 'unregistered',
    mrcapUiFile: uiItem.file,
    openMigoFile: omItem.file,
    parityStatus,
    runtimeBehaviorVerified: false,
    consumerChannel,
    directImportFiles: directCount,
    localFoundationFiles: localCount,
    outsideFoundationFiles: outsideCount,
    signalDiffs,
    propsDiff: {
      shared: sharedProps,
      onlyMrcapUi: onlyMrcapUiProps,
      onlyOpenMigo: onlyOpenMigoProps,
    },
  }
}

/**
 * 执行 mrcap-ui 与 OpenMigo 的只读双向对照分析。
 *
 * 背景：OpenMigo 与 mrcap-ui 独立演进，需要可重复执行的工具定位重叠、独有、导入与行为分歧。
 * 设计意图：输出结构化报告，严格区分“同名”“静态签名接近”“直接导入”与“运行态已验证稳定”。
 * 关键约束：必须显式传入 foundationDir 与 appSrcDir；只读扫描，不修改任何文件，不输出绝对路径。
 */
export function runOpenMigoParityAudit(options) {
  const { foundationDir, appSrcDir, uiSrcDir = DEFAULT_UI_SRC } = options ?? {}
  if (!foundationDir || !appSrcDir) {
    throw new Error('必须同时显式提供 --foundation 与 --app-src 目录路径')
  }
  const absFoundation = resolve(foundationDir)
  const absAppSrc = resolve(appSrcDir)
  const absUiSrc = resolve(uiSrcDir)
  for (const [label, dir] of [['--foundation', absFoundation], ['--app-src', absAppSrc], ['--ui-src', absUiSrc]]) {
    if (!existsSync(dir) || !statSync(dir).isDirectory()) {
      throw new Error(`${label} 目录不存在或不是文件夹`)
    }
  }
  const uiComponentsDir = existsSync(join(absUiSrc, 'components')) ? join(absUiSrc, 'components') : absUiSrc

  const uiCatalog = buildComponentCatalog(uiComponentsDir, absUiSrc)
  const omCatalog = buildComponentCatalog(absFoundation, absFoundation)
  const registryMeta = readRegistryMeta(absUiSrc)
  const mrcapSymbols = new Set([...uiCatalog.keys(), ...registryMeta.keys()])
  const imports = scanConsumerImports(absAppSrc, absFoundation, mrcapSymbols)

  const importLookup = {
    direct: new Map(imports.directMrcapUi.map((item) => [item.symbol, item])),
    local: new Map(imports.localFoundation.map((item) => [item.symbol, item])),
    outside: new Map(imports.localOutsideFoundation.map((item) => [item.symbol, item])),
  }

  const overlap = []
  const onlyMrcapUi = []
  const onlyOpenMigo = []

  for (const [name, uiItem] of [...uiCatalog.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const meta = registryMeta.get(name)
    if (omCatalog.has(name)) {
      overlap.push(compareOverlapItem(name, uiItem, omCatalog.get(name), meta, importLookup))
    } else {
      onlyMrcapUi.push({
        name,
        registered: Boolean(meta?.registered),
        maturity: meta?.maturity ?? 'unregistered',
        file: uiItem.file,
        directImportFiles: importLookup.direct.get(name)?.fileCount ?? 0,
        outsideFoundationFiles: importLookup.outside.get(name)?.fileCount ?? 0,
      })
    }
  }

  for (const [name, omItem] of [...omCatalog.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (!uiCatalog.has(name)) {
      onlyOpenMigo.push({
        name,
        file: omItem.file,
        localFoundationFiles: importLookup.local.get(name)?.fileCount ?? 0,
      })
    }
  }

  const parityCounts = {
    divergedImplementation: overlap.filter((i) => i.parityStatus === 'diverged-implementation').length,
    propsDiffNeedsRuntimeCheck: overlap.filter((i) => i.parityStatus === 'props-diff-needs-runtime-check').length,
    staticSurfaceAlignedUnverified: overlap.filter((i) => i.parityStatus === 'static-surface-aligned-unverified').length,
  }

  return {
    guarantees: {
      readOnly: true,
      nameOverlapDoesNotImplyBehavioralParity: true,
      directImportDoesNotImplyStable: true,
    },
    summary: {
      mrcapUiExportCount: uiCatalog.size,
      mrcapUiRegisteredCount: registryMeta.size,
      openMigoFoundationExportCount: omCatalog.size,
      overlapCount: overlap.length,
      onlyMrcapUiCount: onlyMrcapUi.length,
      onlyOpenMigoCount: onlyOpenMigo.length,
      appScannedFiles: imports.scannedFileCount,
      directMrcapUiSymbols: imports.directMrcapUi.length,
      directRegisteredAssets: imports.directMrcapUi.filter(({ symbol }) => registryMeta.has(symbol)).length,
      localFoundationSymbols: imports.localFoundation.length,
      localOutsideFoundationSymbols: imports.localOutsideFoundation.length,
      mixedImportSymbols: overlap.filter((i) => i.consumerChannel === 'mixed-import').length,
      parityCounts,
    },
    overlap,
    onlyMrcapUi,
    onlyOpenMigo,
    imports,
  }
}

const STATUS_ZH = {
  'diverged-implementation': '同名但实现/信号分歧',
  'props-diff-needs-runtime-check': '同名且 Props 差异（待运行态复核）',
  'static-surface-aligned-unverified': '静态签名接近（未验证运行态一致）',
}

const CHANNEL_ZH = {
  'direct-mrcap-ui': '直导 mrcap-ui',
  'mixed-import': '混用（mrcap-ui + 本地）',
  'local-foundation': '本地 foundation',
  'local-outside-foundation': '本地非 foundation 同名',
  'unused-in-app-src': '应用源码未直导',
}

export function formatParityMarkdown(report) {
  const { summary, overlap, onlyMrcapUi, onlyOpenMigo, imports } = report
  const lines = [
    '# mrcap-ui ↔ OpenMigo 只读双向对照报告',
    '',
    '> 实证约束：同名不等于行为一致；静态签名接近不等于运行态一致；直接导入 `mrcap-ui` 不等于组件稳定，晋级 `stable` 仍须满足 `docs/quality.md` 的单测、浏览器与真实产品逐项复核。',
    '',
    '## 总览',
    '',
    `| 指标 | 数量 |`,
    `| --- | ---: |`,
    `| mrcap-ui \`src/components\` 候选导出（非全部公开注册；正式注册 ${summary.mrcapUiRegisteredCount} 项） | ${summary.mrcapUiExportCount} |`,
    `| OpenMigo foundation 导出组件/Hook | ${summary.openMigoFoundationExportCount} |`,
    `| 双方同名重叠 | ${summary.overlapCount} |`,
    `| 仅 mrcap-ui | ${summary.onlyMrcapUiCount} |`,
    `| 仅 OpenMigo foundation | ${summary.onlyOpenMigoCount} |`,
    `| 扫描应用源码文件（不含 foundation 与测试） | ${summary.appScannedFiles} |`,
    `| 应用直导 mrcap-ui 符号 | ${summary.directMrcapUiSymbols} |`,
    `| 其中已注册资产 | ${summary.directRegisteredAssets} |`,
    `| 应用导入本地 foundation 符号 | ${summary.localFoundationSymbols} |`,
    `| 应用导入本地非 foundation 同名符号 | ${summary.localOutsideFoundationSymbols} |`,
    `| 重叠组件中实现/信号分歧 | ${summary.parityCounts.divergedImplementation} |`,
    `| 重叠组件中仅 Props 差异（待运行态复核） | ${summary.parityCounts.propsDiffNeedsRuntimeCheck} |`,
    `| 重叠组件中静态签名接近（未验证运行态） | ${summary.parityCounts.staticSurfaceAlignedUnverified} |`,
    '',
    '## 双方重叠与行为分歧初筛',
    '',
  ]

  if (overlap.length === 0) {
    lines.push('无同名重叠组件。')
  } else {
    lines.push('| 组件 | 注册成熟度 | 消费导入来源 | 静态对照状态 | 差异摘要 |')
    lines.push('| --- | --- | --- | --- | --- |')
    for (const item of overlap) {
      const notes = []
      if (item.signalDiffs.length > 0) {
        notes.push(
          '信号: ' +
            item.signalDiffs
              .map((d) => `${d.label}(ui:${d.mrcapUi ? '有' : '无'}/om:${d.openMigo ? '有' : '无'})`)
              .join('、'),
        )
      }
      if (item.propsDiff.onlyMrcapUi.length > 0) notes.push(`仅ui Props: ${item.propsDiff.onlyMrcapUi.join(',')}`)
      if (item.propsDiff.onlyOpenMigo.length > 0) notes.push(`仅om Props: ${item.propsDiff.onlyOpenMigo.join(',')}`)
      const summaryText = notes.length > 0 ? notes.join('；') : '静态信号与 Props 键一致，待运行态对照'
      lines.push(
        `| ${item.name} | ${item.maturity} | ${CHANNEL_ZH[item.consumerChannel]} | ${STATUS_ZH[item.parityStatus]} | ${summaryText} |`,
      )
    }
  }

  lines.push('', '## 仅一方导出', '')
  lines.push(`- 仅 mrcap-ui (${onlyMrcapUi.length}): ${onlyMrcapUi.map((i) => i.name).join(', ') || '无'}`)
  lines.push(`- 仅 OpenMigo foundation (${onlyOpenMigo.length}): ${onlyOpenMigo.map((i) => i.name).join(', ') || '无'}`)

  lines.push('', '## 应用源码导入分流（不代表已通过产品验收）', '')
  lines.push(
    `- 直接导入 \`mrcap-ui\` (${imports.directMrcapUi.length}): ${
      imports.directMrcapUi.map((i) => `${i.symbol}(${i.fileCount} 文件)`).join(', ') || '无'
    }`,
  )
  if (imports.directMrcapUiSubpaths.length > 0) {
    lines.push(
      `- 直接导入 \`mrcap-ui/*\` 子出口 (${imports.directMrcapUiSubpaths.length}): ${
        imports.directMrcapUiSubpaths.map((i) => `${i.symbol}(${i.fileCount} 文件)`).join(', ')
      }`,
    )
  }
  lines.push(
    `- 导入本地 foundation (${imports.localFoundation.length}): ${
      imports.localFoundation.map((i) => `${i.symbol}(${i.fileCount} 文件)`).join(', ') || '无'
    }`,
  )
  lines.push(
    `- 导入本地非 foundation 同名组件 (${imports.localOutsideFoundation.length}): ${
      imports.localOutsideFoundation.map((i) => `${i.symbol} -> ${i.specifiers.join('|')} (${i.fileCount} 文件)`).join(', ') || '无'
    }`,
  )

  return lines.join('\n') + '\n'
}

export function parseCliArgs(argv) {
  const parsed = { foundationDir: '', appSrcDir: '', uiSrcDir: DEFAULT_UI_SRC, json: false, help: false }
  const readValue = (flag, arg, index) => {
    if (arg.includes('=')) {
      const value = arg.slice(flag.length + 1)
      if (!value) throw new Error(`参数 ${flag} 缺少目录路径`)
      return { value, nextIndex: index }
    }
    const next = argv[index + 1]
    if (!next || next.startsWith('-')) throw new Error(`参数 ${flag} 缺少目录路径`)
    return { value: next, nextIndex: index + 1 }
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      parsed.help = true
    } else if (arg === '--json') {
      parsed.json = true
    } else if (arg === '--foundation' || arg.startsWith('--foundation=')) {
      const res = readValue('--foundation', arg, i)
      parsed.foundationDir = res.value
      i = res.nextIndex
    } else if (arg === '--app-src' || arg.startsWith('--app-src=')) {
      const res = readValue('--app-src', arg, i)
      parsed.appSrcDir = res.value
      i = res.nextIndex
    } else if (arg === '--ui-src' || arg.startsWith('--ui-src=')) {
      const res = readValue('--ui-src', arg, i)
      parsed.uiSrcDir = res.value
      i = res.nextIndex
    } else {
      throw new Error(`未知参数: ${arg}`)
    }
  }
  return parsed
}

const USAGE = [
  '用法: npm run audit:parity -- --foundation <OpenMigo foundation 目录> --app-src <应用 src 目录> [--json]',
  '',
  '参数:',
  '  --foundation <dir>  必填，指向 OpenMigo 的 src/components/foundation 目录',
  '  --app-src <dir>     必填，指向应用源码 src 目录',
  '  --ui-src <dir>      可选，默认使用当前 mrcap-ui 仓库的 src 目录',
  '  --json              可选，以 JSON 格式输出结构化结果',
  '  -h, --help          显示帮助并退出',
].join('\n')

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isMain) {
  try {
    const args = parseCliArgs(process.argv.slice(2))
    if (args.help) {
      console.log(USAGE)
      process.exit(0)
    }
    const report = runOpenMigoParityAudit(args)
    process.stdout.write(args.json ? JSON.stringify(report, null, 2) + '\n' : formatParityMarkdown(report))
  } catch (error) {
    console.error(`[audit:parity] ${error instanceof Error ? error.message : String(error)}`)
    console.error(USAGE)
    process.exit(1)
  }
}
