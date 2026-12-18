import { useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { ActionButton, useToast } from 'mrcap-ui'
import mrcapUiMd from '../../skills/mrcap-ui.md?raw'
import infoArchMd from '../../skills/info-architecture.md?raw'
import designTasteMd from '../../skills/design-taste.md?raw'
import settingsFormsMd from '../../skills/settings-and-forms.md?raw'
import stateConcurrencyMd from '../../skills/state-and-concurrency.md?raw'
import interactionMd from '../../skills/interaction-rules.md?raw'
import mobileMd from '../../skills/mobile-guidelines.md?raw'
import auditChecklistMd from '../../skills/ui-audit-checklist.md?raw'

type SkillDocId =
  | 'info-architecture'
  | 'design-taste'
  | 'settings-and-forms'
  | 'state-and-concurrency'
  | 'interaction-rules'
  | 'mobile-guidelines'
  | 'ui-audit-checklist'
  | 'mrcap-ui'

interface SkillDocEntry {
  id: SkillDocId
  label: string
  filePath: string
  content: string
}

const SKILL_DOCS: readonly SkillDocEntry[] = [
  { id: 'info-architecture', label: '信息呈现', filePath: 'skills/info-architecture.md', content: infoArchMd },
  { id: 'design-taste', label: '视觉审美', filePath: 'skills/design-taste.md', content: designTasteMd },
  { id: 'settings-and-forms', label: '设置与表单', filePath: 'skills/settings-and-forms.md', content: settingsFormsMd },
  { id: 'state-and-concurrency', label: '状态与并发', filePath: 'skills/state-and-concurrency.md', content: stateConcurrencyMd },
  { id: 'interaction-rules', label: '交互防呆', filePath: 'skills/interaction-rules.md', content: interactionMd },
  { id: 'mobile-guidelines', label: '移动端规范', filePath: 'skills/mobile-guidelines.md', content: mobileMd },
  { id: 'ui-audit-checklist', label: '审计清单', filePath: 'skills/ui-audit-checklist.md', content: auditChecklistMd },
  { id: 'mrcap-ui', label: '总入口与红线', filePath: 'skills/mrcap-ui.md', content: mrcapUiMd },
]

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="mx-0.5 rounded-[var(--radius-sm)] px-1.5 py-0.5 font-mono text-[11px]"
          style={{ background: 'var(--bg-secondary)', color: 'var(--accent-fg)' }}
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {token.slice(2, -2)}
        </strong>,
      )
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

function MarkdownDocument({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++
      blocks.push(
        <pre
          key={key++}
          className="overflow-x-auto rounded-[var(--radius-md)] border p-3.5 font-mono text-[11.5px] leading-6"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)',
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }

    // Headings
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={key++}
          className="font-display text-[19px] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {renderInline(trimmed.slice(2))}
        </h2>,
      )
      i++
      continue
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3
          key={key++}
          className="border-b pt-3 pb-1.5 text-[14px] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)', borderColor: 'var(--border-subtle)' }}
        >
          {renderInline(trimmed.slice(3))}
        </h3>,
      )
      i++
      continue
    }
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4 key={key++} className="pt-2 text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {renderInline(trimmed.slice(4))}
        </h4>,
      )
      i++
      continue
    }

    // Blockquote（遵循公理 1：柔边浅底圆角框，无粗竖条）
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2))
        i++
      }
      blocks.push(
        <div
          key={key++}
          className="rounded-[var(--radius-md)] border px-3.5 py-2.5 text-[12px] leading-6"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-primary)',
            color: 'var(--text-secondary)',
          }}
        >
          {quoteLines.map((ql, idx) => (
            <p key={idx}>{renderInline(ql)}</p>
          ))}
        </div>,
      )
      continue
    }

    // GFM Table
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim())
      const headers = parseRow(trimmed)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]))
        i++
      }
      blocks.push(
        <div
          key={key++}
          className="overflow-x-auto rounded-[var(--radius-md)] border"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr style={{ background: 'var(--bg-secondary)' }}>
                {headers.map((h, idx) => (
                  <th
                    key={idx}
                    className="whitespace-nowrap border-b px-3 py-2 font-medium"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  >
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                  {r.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2 align-top leading-6"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    // Unordered list
    if (trimmed.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2))
        i++
      }
      blocks.push(
        <ul key={key++} className="space-y-1.5 pl-4 text-[12.5px] leading-6 list-disc" style={{ color: 'var(--text-secondary)' }}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ''))
        i++
      }
      blocks.push(
        <ol key={key++} className="space-y-1.5 pl-5 text-[12.5px] leading-6 list-decimal" style={{ color: 'var(--text-secondary)' }}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      )
      continue
    }

    // Paragraph
    blocks.push(
      <p key={key++} className="text-[12.5px] leading-6" style={{ color: 'var(--text-secondary)' }}>
        {renderInline(trimmed)}
      </p>,
    )
    i++
  }

  return <div className="space-y-3.5">{blocks}</div>
}

/**
 * AI 设计与信息呈现提示词展厅视图。
 * 直接通过 Vite `?raw` 导入 `skills/*.md` 单一事实源，修改提示词后展厅与消费项目 AI 自动保持一致。
 */
export function DesignPromptsView() {
  const { toast } = useToast()
  const [activeId, setActiveId] = useState<SkillDocId>('info-architecture')
  const [copied, setCopied] = useState(false)

  const activeDoc = SKILL_DOCS.find((d) => d.id === activeId) ?? SKILL_DOCS[0]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeDoc.content)
      setCopied(true)
      toast(`已复制 ${activeDoc.filePath}`, 'success')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast('复制失败，请手动选中复制', 'error')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div data-playground-switcher role="tablist" aria-label="AI 设计规范提示词切换">
          {SKILL_DOCS.map((doc) => (
            <button
              key={doc.id}
              type="button"
              role="tab"
              aria-selected={activeId === doc.id}
              onClick={() => setActiveId(doc.id)}
            >
              {doc.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <code className="font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
            {activeDoc.filePath}
          </code>
          <ActionButton size="sm" variant="default" tone="accent" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? '已复制' : '复制提示词'}
          </ActionButton>
        </div>
      </div>

      <article className="playground-story-block p-6 sm:p-7">
        <MarkdownDocument source={activeDoc.content} />
      </article>
    </div>
  )
}
