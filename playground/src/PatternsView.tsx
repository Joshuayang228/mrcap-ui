import { useEffect, useState, type ChangeEvent } from 'react'
import { Plus, Search } from 'lucide-react'
import {
  ActionButton, ConfirmDialog, Drawer, EmptyState, ErrorState, FormField, InlineNotice, ListCell,
  ListGroup, SegmentedControl, SelectField, Skeleton, Switch, TextField, readingContentStyle,
} from 'mrcap-ui'

const initial = [
  { id: 1, title: '城市散步指南', note: '周末沿河散步，记录沿途的小店。', done: false },
  { id: 2, title: '写给春天的信', note: '关于季节与日常生活的随笔。', done: false },
  { id: 3, title: '从一颗种子开始', note: '阳台上的第一本园艺手册。', done: true },
]
type Entry = typeof initial[number]

// 展厅和独立消费测试共用这个样张。只在确认后写入内存，切换视图不丢失筛选和设置。
export function PatternsView() {
  const [page, setPage] = useState('library')
  const [entries, setEntries] = useState(initial)
  const [query, setQuery] = useState('')
  const [showNotes, setShowNotes] = useState(true)
  const [hideRead, setHideRead] = useState(false)
  const [draft, setDraft] = useState<Entry | null>(null)
  const [discard, setDiscard] = useState(false)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'ready' | 'loading' | 'error'>('ready')
  useEffect(() => {
    if (status !== 'loading') return
    const timer = window.setTimeout(() => setStatus('ready'), 400)
    return () => window.clearTimeout(timer)
  }, [status])
  const original = entries.find(entry => entry.id === draft?.id)
  const dirty = draft && (draft.title !== (original?.title ?? '') || draft.note !== (original?.note ?? '') ||
    draft.done !== (original?.done ?? false))
  const term = query.trim().toLowerCase()
  const visible = entries.filter(item => (!hideRead || !item.done) &&
    [item.title, item.note].some(value => value.toLowerCase().includes(term)))

  function edit(item: Entry) {
    setMessage('')
    setDraft(item)
  }

  function close() {
    if (dirty) setDiscard(true)
    else setDraft(null)
  }

  function save() {
    if (!draft?.title.trim()) return
    const item = { ...draft, title: draft.title.trim(), note: draft.note.trim() }
    setEntries(original ? entries.map(row => row.id === item.id ? item : row) : [item, ...entries])
    setDraft(null)
    setMessage('已保存《' + item.title + '》')
  }

  return (
    <section style={readingContentStyle('settings')} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl ariaLabel="页面样张" value={page} onChange={next => { setPage(next); setMessage('') }}
          items={[{ id: 'library', label: '阅读清单' }, { id: 'settings', label: '显示设置' }]} />
        <span className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
          示例数据仅在当前页面保留
        </span>
      </div>
      {page === 'library' ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <TextField aria-label="搜索清单" placeholder="搜索书名或笔记" leadingIcon={<Search size={16} />}
                value={query} onChange={(e: ChangeEvent<HTMLInputElement>) => { setQuery(e.target.value); setMessage('') }} />
            </div>
            <ActionButton variant="solid" tone="accent" disabled={status !== 'ready'}
              onClick={() => edit({ id: entries.length + 1, title: '', note: '', done: false })}>
              <Plus size={16} />新增
            </ActionButton>
          </div>
          {message && <InlineNotice tone="success" role="status">{message}</InlineNotice>}
          {status === 'error' ? (
            <ErrorState title="暂时无法加载清单" description="搜索和显示设置已保留。"
              action={<ActionButton onClick={() => setStatus('loading')}>重新加载</ActionButton>} />
          ) : status === 'loading' ? (
            <div role="status" aria-label="加载清单中"><Skeleton lines={3} /></div>
          ) : visible.length ? (
            <ListGroup title={`共 ${visible.length} 本${hideRead ? ' · 仅看未读' : ''}`}>
              {visible.map(item => (
                <ListCell key={item.id} title={item.title} subtitle={showNotes ? item.note : undefined}
                  value={item.done ? '已读' : '未读'} showArrow onClick={() => edit(item)} />
              ))}
            </ListGroup>
          ) : (
            <EmptyState title="没有匹配的书" description="试试其他关键词，或查看全部书目。"
              action={<ActionButton onClick={() => { setQuery(''); setHideRead(false) }}>查看全部</ActionButton>} />
          )}
          <div className="flex justify-end">
            <ActionButton variant="plain" size="sm" disabled={status !== 'ready'}
              onClick={() => { setMessage(''); setStatus('error') }}>模拟加载失败</ActionButton>
          </div>
        </>
      ) : (
        <ListGroup title="清单外观" footer="返回阅读清单即可查看效果。">
          <ListCell title="显示笔记" subtitle="在书名下显示笔记内容"
            trailing={<Switch label="显示笔记" checked={showNotes} onChange={setShowNotes} />} />
          <ListCell title="仅看未读"
            trailing={<Switch label="仅看未读" checked={hideRead} onChange={setHideRead} />} />
        </ListGroup>
      )}
      <Drawer open={Boolean(draft)} onClose={close} title={original ? '编辑书目' : '新增书目'}
        footer={<div className="flex justify-end gap-2">
          <ActionButton onClick={close}>取消</ActionButton>
          <ActionButton variant="solid" tone="accent" disabled={!draft?.title.trim() || !dirty} onClick={save}>保存</ActionButton>
        </div>}>
        {draft && (
          <div className="space-y-5">
            <FormField label="书名" required error={draft.title && !draft.title.trim() ? '书名不能只有空格' : undefined}>
              {({ controlId, describedBy }) => (
                <TextField id={controlId} aria-describedby={describedBy} required value={draft.title} maxLength={64}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, title: e.target.value })} />
              )}
            </FormField>
            <FormField label="阅读状态">
              {({ controlId }) => (
                <SelectField id={controlId} value={draft.done ? 'read' : 'unread'}
                  onChange={e => setDraft({ ...draft, done: e.target.value === 'read' })}>
                  <option value="unread">未读</option>
                  <option value="read">已读</option>
                </SelectField>
              )}
            </FormField>
            <FormField label="笔记">
              {({ controlId }) => (
                <TextField multiline id={controlId} rows={5} value={draft.note} maxLength={500}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setDraft({ ...draft, note: e.target.value })} />
              )}
            </FormField>
          </div>
        )}
        <ConfirmDialog open={discard} title="放弃本次修改？" description="关闭后无法恢复未保存的内容。"
          confirmLabel="放弃修改" cancelLabel="继续编辑" onClose={() => setDiscard(false)}
          onConfirm={() => { setDiscard(false); setDraft(null) }} />
      </Drawer>
    </section>
  )
}
