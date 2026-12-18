import { useState, type ReactNode } from 'react'
import { Check, CheckCircle2, Copy, Pencil, Trash2, XCircle } from 'lucide-react'
import {
  ActionButton,
  Badge,
  Divider,
  ErrorState,
  IconButton,
  ListCell,
  ListGroup,
  SegmentedControl,
  useToast,
} from 'mrcap-ui'
import visualInfoMd from '../../skills/visual-and-info.md?raw'
import interactionStateMd from '../../skills/interaction-and-state.md?raw'
import mobileMd from '../../skills/mobile-guidelines.md?raw'
import auditGatesMd from '../../skills/audit-and-gates.md?raw'

type SkillDocId = 'visual-and-info' | 'interaction-and-state' | 'mobile-guidelines' | 'audit-and-gates'

interface SkillDocEntry {
  id: SkillDocId
  label: string
  filePath: string
  content: string
}

const SKILL_DOCS: readonly SkillDocEntry[] = [
  { id: 'visual-and-info', label: '1. 视觉与信息', filePath: 'skills/visual-and-info.md', content: visualInfoMd },
  { id: 'interaction-and-state', label: '2. 交互与状态', filePath: 'skills/interaction-and-state.md', content: interactionStateMd },
  { id: 'mobile-guidelines', label: '3. 移动端专章', filePath: 'skills/mobile-guidelines.md', content: mobileMd },
  { id: 'audit-and-gates', label: '4. 审计与红线', filePath: 'skills/audit-and-gates.md', content: auditGatesMd },
]

function CompareGrid({
  title,
  dontTitle,
  doTitle,
  dontContent,
  doContent,
}: {
  title: string
  dontTitle: string
  doTitle: string
  dontContent: ReactNode
  doContent: ReactNode
}) {
  return (
    <section className="playground-story-block overflow-hidden">
      <div className="border-b px-5 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h3>
      </div>
      <div className="grid divide-y divide-[var(--border-subtle)] md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-1.5 text-[length:var(--type-caption)] font-medium" style={{ color: 'var(--danger)' }}>
            <XCircle size={14} aria-hidden="true" />
            <span>反例：{dontTitle}</span>
          </div>
          <div className="flex-1">{dontContent}</div>
        </div>
        <div className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-1.5 text-[length:var(--type-caption)] font-medium" style={{ color: 'var(--success)' }}>
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>正例：{doTitle}</span>
          </div>
          <div className="flex-1">{doContent}</div>
        </div>
      </div>
    </section>
  )
}

function VisualInfoShowcase() {
  return (
    <div className="space-y-4">
      <CompareGrid
        title="对照 1：标题零废话 + 单层白卡（拒绝套框与左侧粗色条）"
        dontTitle="硬凑复述副标题 + 左侧粗色条 + 多层灰白套框"
        doTitle="标题自明 + 单层白卡 + 轻分割线"
        dontContent={
          <div
            className="rounded-[var(--radius-md)] border p-3"
            style={{ borderColor: 'var(--border-color)', background: 'var(--card-bg)' }}
          >
            <div
              className="rounded-md border p-2.5"
              style={{
                borderColor: 'var(--border-color)',
                background: 'var(--bg-secondary)',
                borderLeftWidth: 4,
                borderLeftColor: 'var(--accent)',
              }}
            >
              <div className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                外观设置
              </div>
              <div className="mt-0.5 text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                在这里可以调整外观设置，点击下方选项即可切换界面主题颜色
              </div>
              <div
                className="mt-2 rounded border p-2 text-[length:var(--type-caption)]"
                style={{ borderColor: 'var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-secondary)' }}
              >
                当前主题：瓷青（本机）
              </div>
            </div>
          </div>
        }
        doContent={
          <div
            className="rounded-[var(--radius-card)] border p-4"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
          >
            <div className="text-[length:var(--type-body)] font-semibold" style={{ color: 'var(--text-primary)' }}>
              外观
            </div>
            <Divider className="my-2.5" />
            <div className="flex items-center justify-between text-[length:var(--type-control)]">
              <span style={{ color: 'var(--text-secondary)' }}>主题</span>
              <Badge tone="accent">瓷青</Badge>
            </div>
          </div>
        }
      />

      <CompareGrid
        title="对照 2：数据六态诚实呈现（失败绝不伪装成「0 条记录」）"
        dontTitle="接口报错时仍显示 0 条与成功空态"
        doTitle="明确区分读取失败并提供重试入口"
        dontContent={
          <div
            className="space-y-2 rounded-[var(--radius-card)] border p-4 text-center"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
          >
            <div className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
              共 0 条记录
            </div>
            <div className="text-[length:var(--type-control)]" style={{ color: 'var(--text-secondary)' }}>
              暂无数据
            </div>
          </div>
        }
        doContent={
          <ErrorState
            title="未能读取记录"
            description="本地服务暂时无响应，已有数据未受影响。"
            action={<ActionButton size="sm" variant="default">重新读取</ActionButton>}
          />
        }
      />
    </div>
  )
}

function InteractionStateShowcase() {
  const [badHover, setBadHover] = useState(false)
  const [goodHover, setGoodHover] = useState(false)
  const [seg, setSeg] = useState('standard')

  return (
    <div className="space-y-4">
      <CompareGrid
        title="对照 1：悬停零抖动（把鼠标分别移到下方两行试试）"
        dontTitle="悬停才动态插入按钮，挤动旁边文字跳动"
        doTitle="预留固定槽位原位互斥显隐，位移 = 0px"
        dontContent={
          <div
            onMouseEnter={() => setBadHover(true)}
            onMouseLeave={() => setBadHover(false)}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2.5"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
          >
            <span className="truncate text-[length:var(--type-control)]" style={{ color: 'var(--text-primary)' }}>
              鼠标悬停到我身上看右侧日期
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
                今天 10:15
              </span>
              {badHover ? (
                <ActionButton size="sm" variant="plain">删除</ActionButton>
              ) : null}
            </div>
          </div>
        }
        doContent={
          <div
            onMouseEnter={() => setGoodHover(true)}
            onMouseLeave={() => setGoodHover(false)}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2.5"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
          >
            <span className="truncate text-[length:var(--type-control)]" style={{ color: 'var(--text-primary)' }}>
              鼠标悬停到我身上看原位替换
            </span>
            <div className="grid shrink-0 items-center justify-items-end">
              <span
                className={`col-start-1 row-start-1 text-[length:var(--type-meta)] ${goodHover ? 'invisible' : 'visible'}`}
                style={{ color: 'var(--text-muted)' }}
              >
                今天 10:15
              </span>
              <div className={`col-start-1 row-start-1 flex items-center gap-1 ${goodHover ? 'visible' : 'invisible'}`}>
                <IconButton label="编辑" size={24}><Pencil size={13} /></IconButton>
                <IconButton label="删除" size={24}><Trash2 size={13} /></IconButton>
              </div>
            </div>
          </div>
        }
      />

      <CompareGrid
        title="对照 2：≤4 项互斥用分段切换 + 按钮写清动作后果"
        dontTitle="3 项硬塞下拉 + 危险按钮与孤立「确定」同重并排"
        doTitle="分段一目了然 + 主次分组且写清动作后果"
        dontContent={
          <div className="space-y-3 rounded-[var(--radius-md)] border p-3.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}>
            <div className="rounded-md border px-2.5 py-1.5 text-[length:var(--type-caption)]" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
              密度：标准 ▾（点开才知道有几项）
            </div>
            <div className="flex justify-end gap-2">
              <ActionButton size="sm" variant="solid" tone="danger">确定</ActionButton>
              <ActionButton size="sm" variant="solid" tone="accent">确定</ActionButton>
            </div>
          </div>
        }
        doContent={
          <div className="space-y-3 rounded-[var(--radius-md)] border p-3.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}>
            <SegmentedControl
              ariaLabel="界面密度"
              value={seg}
              onChange={setSeg}
              items={[
                { id: 'compact', label: '紧凑' },
                { id: 'standard', label: '标准' },
                { id: 'relaxed', label: '宽松' },
              ]}
            />
            <div className="flex items-center justify-between gap-2">
              <ActionButton size="sm" variant="plain" tone="danger">删除草稿</ActionButton>
              <div className="flex gap-2">
                <ActionButton size="sm" variant="plain">取消</ActionButton>
                <ActionButton size="sm" variant="solid" tone="accent">保存设置</ActionButton>
              </div>
            </div>
          </div>
        }
      />
    </div>
  )
}

function MobileShowcaseCompare() {
  return (
    <CompareGrid
      title="移动端铁律：无 Hover 依赖 + ≥44px 拇指热区"
      dontTitle="24px 碎按钮挤在一起，且把关键操作藏在 hover 后"
      doTitle="48px ListCell 整行可点，操作入口常驻清晰"
      dontContent={
        <div className="rounded-[var(--radius-md)] border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}>
          <div className="flex items-center justify-between text-[length:var(--type-meta)]">
            <span style={{ color: 'var(--text-primary)' }}>语音播报</span>
            <span style={{ color: 'var(--text-muted)' }}>（手机端悬停不出来，点不到编辑）</span>
          </div>
        </div>
      }
      doContent={
        <ListGroup>
          <ListCell title="语音播报" value="自动盲听" showArrow onClick={() => {}} />
          <ListCell title="清空本地缓存" tone="danger" showArrow onClick={() => {}} />
        </ListGroup>
      }
    />
  )
}

function AuditGatesShowcase() {
  const pairs = [
    ['原生表单', '<select> / <input type="date">', '<SelectField> / <DateField>'],
    ['Tailwind v4 裸线', 'ring-2 / divide-y', 'ring-1 ring-[var(--border-color)]'],
    ['魔法层级', 'z-[9999] / z-50', 'z-[var(--z-modal)] / Z_INDEX'],
    ['fieldset 陷阱', '<fieldset className="m-0">', '<fieldset className="space-y-3">'],
    ['菜单被裁切', 'section overflow-hidden + menu', '<DropdownMenu />（Portal）'],
    ['左侧粗色条', 'border-l-4 标状态', '底色、字重与留白'],
    ['系统弹窗', 'window.alert() / confirm()', '<ModalShell> / <ToastProvider>'],
    ['硬编码色值', 'bg-[#216f8b] / text-[#fff]', 'var(--accent) / var(--text-primary)'],
    ['移动端 100vh', 'h-screen / 100vh', 'h-dvh / 100dvh'],
    ['过小碎字', 'text-[9px] / text-[length:var(--type-meta)]', 'var(--type-meta) (11px+)'],
    ['裸比例与抢滚轮', 'aspect-[4/3] / 卡片内滚轮', 'MEDIA_FRAME_PRESETS / 外栏唯一滚'],
    ['移动端隐藏操作', 'opacity-0 group-hover:opacity-100', 'mobile: true 拦截，入口常驻可见'],
  ] as const

  return (
    <section className="playground-story-block space-y-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
            18 条 AST 代码门禁自动拦截速查
          </h3>
          <Badge tone="success">AST 机器硬拦截</Badge>
          <Badge tone="neutral">+ 16 项 AI 提示词巡检</Badge>
        </div>
        <code className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
          import &#123; auditMrcapUi &#125; from &apos;mrcap-ui/gate&apos;
        </code>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {pairs.map(([name, bad, good]) => (
          <div
            key={name}
            className="space-y-1.5 rounded-[var(--radius-md)] border p-3"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[length:var(--type-caption)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                {name}
              </span>
              <Badge tone="accent">AST</Badge>
            </div>
            <div className="rounded px-2 py-1 font-mono text-[length:var(--type-meta)]" style={{ background: 'color-mix(in srgb, var(--danger) 10%, transparent)', color: 'var(--danger)' }}>
              ✕ {bad}
            </div>
            <div className="rounded px-2 py-1 font-mono text-[length:var(--type-meta)]" style={{ background: 'color-mix(in srgb, var(--success) 10%, transparent)', color: 'var(--success)' }}>
              ✓ {good}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index))
    const token = match[0]
    if (token.startsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="mx-0.5 rounded-[var(--radius-sm)] px-1.5 py-0.5 font-mono text-[length:var(--type-meta)]"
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
  if (lastIndex < text.length) parts.push(text.slice(lastIndex))
  return parts
}

function MarkdownDocument({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const trimmed = lines[i].trim()
    if (!trimmed) {
      i++
      continue
    }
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
          className="overflow-x-auto rounded-[var(--radius-md)] border p-3.5 font-mono text-[length:var(--type-caption)] leading-6"
          style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2 key={key++} className="font-display text-[length:var(--type-title)] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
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
          className="border-b pt-2.5 pb-1.5 text-[length:var(--type-body)] font-semibold tracking-tight"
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
        <h4 key={key++} className="pt-1.5 text-[length:var(--type-control)] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {renderInline(trimmed.slice(4))}
        </h4>,
      )
      i++
      continue
    }
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2))
        i++
      }
      blocks.push(
        <div
          key={key++}
          className="rounded-[var(--radius-md)] border px-3.5 py-2 text-[length:var(--type-caption)] leading-6"
          style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-secondary)' }}
        >
          {quoteLines.map((ql, idx) => (
            <p key={idx}>{renderInline(ql)}</p>
          ))}
        </div>,
      )
      continue
    }
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (row: string) =>
        row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
      const headers = parseRow(trimmed)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]))
        i++
      }
      blocks.push(
        <div key={key++} className="overflow-x-auto rounded-[var(--radius-md)] border" style={{ borderColor: 'var(--border-subtle)' }}>
          <table className="w-full border-collapse text-left text-[length:var(--type-caption)]">
            <thead>
              <tr style={{ background: 'var(--bg-secondary)' }}>
                {headers.map((h, idx) => (
                  <th key={idx} className="whitespace-nowrap border-b px-3 py-2 font-medium" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 align-top leading-6" style={{ color: 'var(--text-secondary)' }}>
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
    if (trimmed.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2))
        i++
      }
      blocks.push(
        <ul key={key++} className="list-disc space-y-1.5 pl-4 text-[length:var(--type-control)] leading-6" style={{ color: 'var(--text-secondary)' }}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      )
      continue
    }
    if (/^\d+\.\s/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ''))
        i++
      }
      blocks.push(
        <ol key={key++} className="list-decimal space-y-1.5 pl-5 text-[length:var(--type-control)] leading-6" style={{ color: 'var(--text-secondary)' }}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      )
      continue
    }
    blocks.push(
      <p key={key++} className="text-[length:var(--type-control)] leading-6" style={{ color: 'var(--text-secondary)' }}>
        {renderInline(trimmed)}
      </p>,
    )
    i++
  }

  return <div className="space-y-3">{blocks}</div>
}

export function DesignPromptsView() {
  const { toast } = useToast()
  const [activeId, setActiveId] = useState<SkillDocId>('visual-and-info')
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
        <div data-playground-switcher role="tablist" aria-label="4 份去重专题规范">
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
          <code className="font-mono text-[length:var(--type-meta)]" style={{ color: 'var(--text-muted)' }}>
            {activeDoc.filePath}
          </code>
          <ActionButton size="sm" variant="default" tone="accent" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? '已复制' : '复制给 AI'}
          </ActionButton>
        </div>
      </div>

      {/* 顶部活体 ❌/✅ 可视化对照区 */}
      {activeId === 'visual-and-info' && <VisualInfoShowcase />}
      {activeId === 'interaction-and-state' && <InteractionStateShowcase />}
      {activeId === 'mobile-guidelines' && <MobileShowcaseCompare />}
      {activeId === 'audit-and-gates' && <AuditGatesShowcase />}

      {/* 下方单一事实源规范正文（审计页跳过已可视化展示的 §1 表格，避免同屏重复） */}
      <article className="playground-story-block p-6 sm:p-7">
        <MarkdownDocument
          source={
            activeId === 'audit-and-gates'
              ? activeDoc.content.replace(/## 1\. 18 条机器拦截硬红线[\s\S]*?(?=## 2\.)/, '')
              : activeDoc.content
          }
        />
      </article>
    </div>
  )
}
