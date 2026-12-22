import { existsSync, statSync, readFileSync, readdirSync } from 'fs';
import { resolve, relative, join } from 'path';
import ts from 'typescript';

// src/gate/index.ts
var DEFAULT_EXCLUDES = ["node_modules", "foundation", "playground"];
var ALLOWED_RAW_INPUT_TYPES = /* @__PURE__ */ new Set(["file", "range", "color", "checkbox", "radio"]);
var EXPLICIT_RING_COLOR = /\bring-(?:\[[^\]]+\]|(?:transparent|current|inherit|white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)\b)/;
var EXPLICIT_DIVIDE_COLOR = /\bdivide-(?:\[[^\]]+\]|(?:transparent|current|inherit|white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)\b)/;
function collectTsxFiles(dir, excludes, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (excludes.includes(entry)) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      collectTsxFiles(full, excludes, out);
    } else if (entry.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}
function getStringAttr(node, ast, attrName) {
  for (const prop of node.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.name.getText(ast) === attrName && prop.initializer) {
      if (ts.isStringLiteral(prop.initializer)) return prop.initializer.text;
      if (ts.isJsxExpression(prop.initializer) && prop.initializer.expression) {
        return prop.initializer.expression.getText(ast);
      }
    }
  }
  return void 0;
}
function hasAttr(node, ast, attrName) {
  return node.attributes.properties.some(
    (prop) => ts.isJsxAttribute(prop) && prop.name.getText(ast) === attrName
  );
}
function auditMrcapUi(options) {
  const cwd = options.cwd ?? process.cwd();
  const srcRoot = resolve(cwd, options.srcDir);
  const excludes = options.excludePathSegments ?? DEFAULT_EXCLUDES;
  const disabled = new Set(options.disabledRules ?? []);
  const violations = [];
  if (!existsSync(srcRoot) || !statSync(srcRoot).isDirectory()) {
    throw new Error("\u95E8\u7981\u626B\u63CF\u76EE\u5F55\u65E0\u6548 " + srcRoot);
  }
  const files = collectTsxFiles(srcRoot, excludes);
  if (!files.length) throw new Error("\u95E8\u7981\u672A\u627E\u5230\u53EF\u68C0\u67E5\u7684 TSX \u6587\u4EF6 " + srcRoot);
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const rel = relative(cwd, file).replaceAll("\\", "/");
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const push = (rule, node, message) => {
      if (disabled.has(rule)) return;
      const { line } = ast.getLineAndCharacterOfPosition(node.getStart(ast));
      violations.push({ rule, file: rel, line: line + 1, message });
    };
    const visit = (node, insideClippedSection, insideSurfaceCard) => {
      let nextClipped = insideClippedSection;
      let nextInsideCard = insideSurfaceCard;
      if (ts.isJsxElement(node)) {
        const openTag = node.openingElement.tagName.getText(ast);
        const openCls = getStringAttr(node.openingElement, ast, "className") ?? "";
        if (openTag === "section" && openCls.includes("overflow-hidden")) {
          nextClipped = true;
        }
        if (openTag === "SurfaceCard") {
          nextInsideCard = true;
        }
      }
      if (ts.isCallExpression(node)) {
        const exprText = node.expression.getText(ast);
        if (/^(?:window\.)?(?:alert|confirm|prompt)$/.test(exprText)) {
          push(
            "no-system-dialog",
            node,
            `\u7981\u6B62\u8C03\u7528\u7CFB\u7EDF\u539F\u751F ${exprText}()\uFF0C\u8BF7\u4F7F\u7528 mrcap-ui \u7684 ModalShell / ConfirmDialog / ToastProvider`
          );
        }
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(ast);
        const cls = getStringAttr(node, ast, "className") ?? "";
        const styleText = getStringAttr(node, ast, "style") ?? "";
        if (tag === "select" || tag === "textarea") {
          push("raw-form-control", node, `\u7981\u6B62\u624B\u5199\u539F\u751F <${tag}>\uFF0C\u8BF7\u4F7F\u7528 mrcap-ui \u7684 SelectField / TextField`);
        } else if (tag === "input") {
          const typeVal = (getStringAttr(node, ast, "type") ?? "text").replace(/^['"`]|['"`]$/g, "");
          if (typeVal === "date") {
            push("raw-date-input", node, '\u7981\u6B62\u4F7F\u7528\u539F\u751F <input type="date">\uFF0C\u8BF7\u4F7F\u7528 mrcap-ui \u7684 DateField');
          } else if (!ALLOWED_RAW_INPUT_TYPES.has(typeVal)) {
            push("raw-form-control", node, `\u7981\u6B62\u624B\u5199\u539F\u751F <input type="${typeVal}">\uFF0C\u8BF7\u4F7F\u7528 mrcap-ui \u7684 TextField`);
          }
        }
        if (tag === "TextField") {
          const typeVal = (getStringAttr(node, ast, "type") ?? "").replace(/^['"`]|['"`]$/g, "");
          if (typeVal === "date") {
            push("raw-date-input", node, '\u7981\u6B62 <TextField type="date">\uFF0C\u8BF7\u4F7F\u7528 mrcap-ui \u7684 DateField');
          }
          if (hasAttr(node, ast, "title")) {
            push("textfield-title", node, "<TextField> \u7981\u6B62\u7ED1\u5B9A title={...}\uFF08\u9632\u6B62\u60AC\u505C\u5F39\u51FA\u8D85\u957F\u539F\u751F tooltip\uFF09");
          }
        }
        if (tag === "fieldset" && /(?:^|['"`\s])m-0(?:$|['"`\s])/.test(cls)) {
          push("fieldset-margin-zero", node, "<fieldset> \u7981\u6B62\u643A\u5E26 m-0\uFF08\u4F1A\u8986\u5199 Tailwind v4 \u96F6\u6743\u91CD space-y-* \u533A\u5757\u95F4\u8DDD\uFF09");
        }
        if (/\bring-(?:1|2|4|8)\b/.test(cls) && !EXPLICIT_RING_COLOR.test(cls)) {
          push("bare-ring", node, "\u7981\u6B62\u4E0D\u5E26\u663E\u5F0F\u989C\u8272\u7C7B\u7684\u88F8 ring-1/2/4/8\uFF08Tailwind v4 \u9ED8\u8BA4 currentColor \u9ED1\u6846\uFF09");
        }
        if (/\bdivide-[xy]\b/.test(cls) && !EXPLICIT_DIVIDE_COLOR.test(cls)) {
          push("bare-divide", node, "\u7981\u6B62\u4E0D\u5E26\u663E\u5F0F\u989C\u8272\u7C7B\u7684\u88F8 divide-y / divide-x\uFF08\u987B\u663E\u5F0F\u5199 divide-[var(--border-subtle)]\uFF09");
        }
        for (const match of cls.matchAll(/\bz-\[(\d+)\]/g)) {
          if (Number(match[1]) >= 10) {
            push("magic-z-index", node, `\u7981\u6B62\u624B\u5199\u9B54\u6CD5\u5C42\u7EA7 ${match[0]}\uFF0C\u8BF7\u4F7F\u7528 Z_INDEX \u6216 var(--z-*) \u9636\u68AF`);
          }
        }
        for (const match of cls.matchAll(/\bz-(?:30|40|50)\b/g)) {
          push("magic-z-index", node, `\u7981\u6B62\u624B\u5199\u88F8\u5C42\u7EA7 ${match[0]}\uFF0C\u8BF7\u4F7F\u7528 Z_INDEX \u6216 var(--z-*) \u9636\u68AF`);
        }
        const roleAttr = getStringAttr(node, ast, "role") ?? "";
        if (insideClippedSection && roleAttr.includes("menu")) {
          push("clipped-menu-section", node, '\u7981\u6B62\u5728 overflow-hidden \u7684 <section> \u5185\u5D4C\u5957 role="menu"\uFF08\u4F1A\u88C1\u526A\u4E0B\u62C9\u83DC\u5355\uFF09');
        }
        if (tag === "EmptyState" || tag === "ErrorState") {
          const parent = ts.isJsxOpeningElement(node) ? node.parent?.parent : node.parent;
          if (parent && ts.isJsxElement(parent)) {
            const parentCls = getStringAttr(parent.openingElement, ast, "className") ?? "";
            if (parentCls.includes("items-center") && parentCls.includes("justify-center") && /\bp-(6|8|10|12)\b/.test(parentCls)) {
              push(
                "centered-state-wrapper",
                parent.openingElement,
                `<${tag}> \u5916\u5C42\u7981\u6B62\u5305\u88F9\u5C45\u4E2D\u5927\u7559\u767D\u5BB9\u5668\uFF0C\u5E94\u76F4\u63A5\u653E\u5165\u5185\u5BB9\u533A\u5168\u5BBD\u8D34\u9876\u5C55\u793A`
              );
            }
          }
        }
        if (/\bborder-l-(?:2|4|8)\b/.test(cls)) {
          push("no-left-accent-stripe", node, "\u7981\u6B62\u4F7F\u7528\u5DE6\u4FA7\u7C97\u7AD6\u6761\uFF08border-l-2/4/8\uFF09\u6807\u72B6\u6001\u6216\u5C42\u7EA7\uFF0C\u8BF7\u6539\u7528\u5E95\u8272\u3001\u5B57\u91CD\u4E0E\u7559\u767D");
        }
        const hexMatch = cls.match(/\b(?:bg|text|border|from|to|via)-\[#[0-9a-fA-F]{3,8}\]/g);
        if (hexMatch) {
          push("no-hardcoded-color", node, `\u7981\u6B62\u786C\u7F16\u7801\u88F8\u8272\u503C ${hexMatch[0]}\uFF0C\u8BF7\u4F7F\u7528\u8BED\u4E49 CSS \u53D8\u91CF\uFF08\u5982 var(--accent)\uFF09`);
        }
        if (/\b(?:min-)?h-screen\b/.test(cls) || /\b100vh\b/.test(cls) || /\b100vh\b/.test(styleText)) {
          push("no-100vh", node, "\u7981\u6B62\u4F7F\u7528 h-screen / 100vh\uFF0C\u8BF7\u6539\u7528 h-dvh / min-h-dvh / 100dvh \u4EE5\u517C\u5BB9\u79FB\u52A8\u7AEF\u89C6\u53E3");
        }
        const rogueFont = cls.match(/\btext-\[(?:(?:[6-9]|10)(?:\.\d+)?|\d+\.\d+)px\]/);
        if (rogueFont) {
          push(
            "no-micro-font",
            node,
            `\u7981\u6B62\u4F7F\u7528\u8FC7\u5C0F\u788E\u5B57\u6216\u6742\u6563\u5C0F\u6570\u50CF\u7D20\u5B57\u53F7 ${rogueFont[0]}\uFF0C\u8BF7\u4F7F\u7528 --type-* \u5B57\u9636\uFF0C\u6807\u7B7E\u4E0E\u63D0\u793A\u53EF\u7528 --type-label / --type-hint`
          );
        }
        const bareAspect = cls.match(/\baspect-\[[^\]]+\]/);
        if (bareAspect) {
          push("no-bare-aspect", node, `\u7981\u6B62\u624B\u5199\u88F8 ${bareAspect[0]}\uFF0C\u8BF7\u590D\u7528 MEDIA_FRAME_PRESETS / mediaFrameStyle()`);
        }
        if (insideSurfaceCard && /\bmax-h-\[/.test(cls) && /\boverflow-y-auto\b/.test(cls)) {
          push("no-card-inner-scroll", node, "\u7981\u6B62\u5728 SurfaceCard \u5185\u518D\u5957 max-h-[...] overflow-y-auto \u4E0E\u5916\u680F\u62A2\u6EDA\u8F6E");
        }
        if (options.mobile && /\bopacity-0\b/.test(cls) && /\bgroup-hover:opacity-100\b/.test(cls)) {
          push("mobile-no-hover-only", node, "\u79FB\u52A8\u7AEF\u7981\u6B62\u7528 opacity-0 group-hover:opacity-100 \u9690\u85CF\u64CD\u4F5C\u5165\u53E3\uFF08\u624B\u673A\u7AEF\u65E0 hover\uFF09");
        }
      }
      ts.forEachChild(node, (child) => visit(child, nextClipped, nextInsideCard));
    };
    visit(ast, false, false);
  }
  if (options.cssPath && (!disabled.has("scrollbar-width-thin") || !disabled.has("no-micro-font"))) {
    const cssFull = resolve(cwd, options.cssPath);
    if (!existsSync(cssFull)) throw new Error("\u95E8\u7981 CSS \u6587\u4EF6\u4E0D\u5B58\u5728 " + cssFull);
    const css = readFileSync(cssFull, "utf8").replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, " "));
    if (!disabled.has("no-micro-font")) {
      for (const match of css.matchAll(/(?:^|(?<=[{;]))\s*font-size\s*:\s*(?:1[12]\.5px\b|calc\(\s*1rem\s*\*\s*1[12]\.5\s*\/\s*15\s*\))/gi)) {
        violations.push({
          rule: "no-micro-font",
          file: relative(cwd, cssFull).replaceAll("\\", "/"),
          line: css.slice(0, match.index + match[0].search(/\S/)).split("\n").length,
          message: "\u7D27\u51D1\u6807\u7B7E\u548C\u63D0\u793A\u8BF7\u4F7F\u7528 var(--type-label) \u6216 var(--type-hint)"
        });
      }
    }
    if (!disabled.has("scrollbar-width-thin") && /scrollbar-width\s*:\s*thin/i.test(css)) {
      violations.push({
        rule: "scrollbar-width-thin",
        file: relative(cwd, cssFull).replaceAll("\\", "/"),
        line: 1,
        message: "\u7981\u6B62\u5199\u5165 scrollbar-width: thin\uFF08Chromium 121+ \u4F1A\u5FFD\u7565\u5168\u5C40 ::-webkit-scrollbar \u9690\u5F62\u7EC6\u6EDA\u52A8\u6761\uFF09"
      });
    }
  }
  return violations;
}
function formatMrcapGateViolations(violations) {
  return violations.map((v) => `[${v.rule}] ${v.file}:${v.line} \u2014 ${v.message}`).join("\n");
}

export { auditMrcapUi, formatMrcapGateViolations };
//# sourceMappingURL=gate.js.map
//# sourceMappingURL=gate.js.map