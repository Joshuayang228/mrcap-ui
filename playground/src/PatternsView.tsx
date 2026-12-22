import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { BookOpen, Columns2, Plus, Search, Settings } from 'lucide-react'
import {
  CommandPalette, DataTable, ResizeHandle, ToastProvider, useToast,
  ActionButton, BottomTabBar, ConfirmDialog, Drawer, EmptyState, ErrorState, FormField, InlineNotice, ListCell,
  ListGroup, MobileTopBar, SegmentedControl, SelectField, Skeleton, Switch, TextField, readingContentStyle,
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
  const container = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [compact, setCompact] = useState(false)
  const [selected, setSelected] = useState<number>()
  const [drill, setDrill] = useState(false)
  const [preview, setPreview] = useState(true)
  const [searchNotes, setSearchNotes] = useState(true)
  // 宿主侧栏会压缩样张。按容器切换导航，收窄后默认留在列表，保留选中记录。
  useEffect(() => {
    if (!container.current || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      const narrow = entry.contentRect.width < 640
      setCompact(narrow)
      if (!narrow) setDrill(false)
    })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])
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
    [item.title, searchNotes ? item.note : ''].some(value => value.toLowerCase().includes(term)))

  const current = visible.find(item => item.id === selected) ?? visible[0]
  const detailOnly = compact && drill && Boolean(current)
  const tabs = [
    { id: 'library', label: '阅读清单', icon: <BookOpen size={20} /> },
    { id: 'workspace', label: '工作区', icon: <Columns2 size={20} /> },
    { id: 'settings', label: '显示设置', icon: <Settings size={20} /> },
  ]

  function navigate(next: string) {
    setPage(next)
    setDrill(false)
    setMessage('')
  }

  function back() {
    setDrill(false)
    requestAnimationFrame(() => container.current?.querySelector<HTMLButtonElement>('button[aria-current="true"]')?.focus())
  }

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
    setSelected(item.id)
    setDrill(false)
    setMessage('已保存《' + item.title + '》')
  }

  return (
    <section ref={container} style={readingContentStyle('settings')} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {compact ? (
          <MobileTopBar title={detailOnly ? '书目详情' : tabs.find(tab => tab.id === page)?.label}
            onBack={detailOnly ? back : undefined} backLabel="返回清单" />
        ) : (
          <SegmentedControl ariaLabel="页面样张" value={page} onChange={navigate} items={tabs} />
        )}
        <span className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
          示例数据仅在当前页面保留
        </span>
      </div>
      {page === 'workspace' ? (
        <ToastProvider>
          {message && <InlineNotice tone="success" role="status">{message}</InlineNotice>}
          <ReadingWorkspace entries={entries} compact={compact} selected={selected} select={setSelected} edit={edit} />
        </ToastProvider>
      ) : page === 'library' ? (
        <>
          <div hidden={detailOnly} className={detailOnly ? undefined : 'flex flex-wrap items-center gap-3'}>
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
            <div className={compact ? '' : 'grid grid-cols-2 items-start gap-5'}>
              <ListGroup className={detailOnly ? 'hidden' : ''} title={`共 ${visible.length} 本${hideRead ? ' · 仅看未读' : ''}`}>
                {visible.map(item => {
                  const chars = Array.from(item.note)
                  const summary = preview && chars.length > 32 ? chars.slice(0, 32).join('') + '…' : item.note
                  return (
                    <ListCell key={item.id} title={item.title} subtitle={showNotes ? summary : undefined}
                      current={item === current && (!compact || selected === item.id)}
                      value={item.done ? '已读' : '未读'} showArrow={compact} onClick={() => {
                        setSelected(item.id)
                        setMessage('')
                        if (compact) {
                          setDrill(true)
                          requestAnimationFrame(() => heading.current?.focus())
                        }
                      }} />
                  )
                })}
              </ListGroup>
              {(!compact || detailOnly) && (
                <article aria-label="书目详情" className="min-w-0 space-y-4 rounded-[var(--radius-card)] border p-5 [overflow-wrap:anywhere]"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span style={{ color: 'var(--accent-fg)' }}>{current.done ? '已读' : '未读'}</span>
                    <ActionButton onClick={() => edit(current)}>编辑书目</ActionButton>
                  </div>
                  <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold">{current.title}</h2>
                  <p className="whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {current.note || '还没有笔记，可在编辑书目中添加。'}
                  </p>
                </article>
              )}
            </div>
          ) : (
            <EmptyState title="没有匹配的书" description="试试其他关键词，或查看全部书目。"
              action={<ActionButton onClick={() => { setQuery(''); setHideRead(false) }}>查看全部</ActionButton>} />
          )}
          <div className={detailOnly ? 'hidden' : 'flex justify-end'}>
            <ActionButton variant="plain" size="sm" disabled={status !== 'ready'}
              onClick={() => { setMessage(''); setStatus('error') }}>模拟加载失败</ActionButton>
          </div>
        </>
      ) : (
        <>
          <ListGroup title="列表外观">
            <ListCell title="显示笔记" subtitle="在书名下显示笔记内容"
              trailing={<Switch label="显示笔记" checked={showNotes} onChange={setShowNotes} />} />
            {showNotes && <ListCell title="精简预览" subtitle="长笔记仅显示前 32 个字符"
              trailing={<Switch label="精简预览" checked={preview} onChange={setPreview} />} />}
          </ListGroup>
          <ListGroup title="筛选与搜索">
            <ListCell title="仅看未读"
              trailing={<Switch label="仅看未读" checked={hideRead} onChange={setHideRead} />} />
            <ListCell title="搜索笔记" subtitle="关闭后只匹配书名"
              trailing={<Switch label="搜索笔记" checked={searchNotes} onChange={setSearchNotes} />} />
          </ListGroup>
          <ListGroup title="偏好管理" footer="仅恢复显示与筛选偏好，保留书目和搜索词。">
            <ListCell title="恢复默认设置" disabled={showNotes && preview && !hideRead && searchNotes}
              onClick={() => { setShowNotes(true); setPreview(true); setHideRead(false); setSearchNotes(true) }} />
          </ListGroup>
          <CompactPreview />
        </>
      )}
      {compact && !detailOnly && <BottomTabBar items={tabs} activeId={page} onSelect={navigate} ariaLabel="页面样张" />}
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

/** 用独立草稿演示两种密度，避免样张的保存动作修改上方阅读清单。 */
function CompactPreview() {
  const [mode, setMode] = useState('note')
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState('')
  return (
    <section aria-label="紧凑控件预览" className="space-y-5 pb-5">
      <h3 className="font-medium">紧凑控件预览</h3>
      <div className="foundation-compact-form flex flex-wrap items-center gap-x-3 gap-y-5">
        <div className="w-32">
          <SelectField aria-label="输入内容" value={mode} onChange={e => setMode(e.target.value)}>
            <option value="note">笔记</option>
            <option value="title">书名</option>
          </SelectField>
        </div>
        <ActionButton size="sm" onClick={() => { setDraft(''); setSaved('') }}>清空</ActionButton>
        <ActionButton onClick={() => setDraft(saved)}>恢复草稿</ActionButton>
      </div>
      <SegmentedControl className="foundation-compose-mode" ariaLabel="输入模式" value={mode}
        onChange={setMode} items={[{ id: 'note', label: '笔记' }, { id: 'title', label: '书名' }]} />
      <TextField multiline rows={3} aria-label="预览草稿" className="foundation-compact-editor w-full px-3"
        placeholder={mode === 'note' ? '输入笔记' : '输入书名'} value={draft}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setDraft(e.target.value)} />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[length:var(--type-hint)]" role="status">
          {saved && saved === draft ? '草稿已保存' : '切换页面后清空'}
        </span>
        <ActionButton className="foundation-compose-submit" variant="solid" tone="accent"
          disabled={!draft.trim()} onClick={() => setSaved(draft)}>保存草稿</ActionButton>
      </div>
    </section>
  )
}

// 工作区复用清单的书目与编辑抽屉。行操作只查看，行内编辑和命令查找各有独立入口。
function ReadingWorkspace({ entries, compact, selected, select, edit }: {
  entries: Entry[]
  compact: boolean
  selected?: number
  select: (id: number) => void
  edit: (entry: Entry) => void
}) {
  const [width, setWidth] = useState(340)
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const latestEntries = useRef(entries)
  useEffect(() => { latestEntries.current = entries }, [entries])
  const active = entries.find(entry => entry.id === selected) ?? entries[0]
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">全部书目 · {entries.length}</h2>
        <ActionButton onClick={() => setOpen(true)}><Search size={16} />查找书目</ActionButton>
      </div>
      <div className={compact ? 'space-y-4' : 'flex items-stretch gap-2'}>
        <div className="min-w-0 shrink-0" style={{ width: compact ? '100%' : width }}>
          <DataTable compact data={entries} getRowKey={entry => String(entry.id)}
            onRowClick={entry => select(entry.id)}
            columns={[
              { key: 'title', header: '书名', render: entry => (
                <span className="[overflow-wrap:anywhere]" aria-current={entry === active || undefined}
                  style={{ color: entry === active ? 'var(--accent-fg)' : undefined }}>
                  {entry.title}
                </span>
              ) },
              { key: 'edit', header: '操作', align: 'right', render: entry => (
                <ActionButton size="sm" aria-label={'编辑' + entry.title} onClick={() => edit(entry)}>编辑</ActionButton>
              ) },
            ]} />
        </div>
        {!compact && <ResizeHandle ariaLabel="调整书目表宽度" range={{ min: 240, max: 400, value: width }}
          onResize={delta => setWidth(value => Math.max(240, Math.min(400, value + delta)))} />}
        <article aria-label="当前书目" className="min-w-0 flex-1 space-y-3 rounded-[var(--radius-card)] border p-4 [overflow-wrap:anywhere]"
          style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{active.done ? '已读' : '未读'}</span>
          <h3 className="font-semibold">{active.title}</h3>
          <p className="whitespace-pre-wrap">{active.note || '暂无笔记'}</p>
        </article>
      </div>
      {!compact && <p className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
        表格宽度 {width}px · 拖动分隔线或聚焦后按左右键，按住 Shift 微调。
      </p>}
      <CommandPalette open={open} onClose={() => setOpen(false)} ariaLabel="查找书目"
        placeholder="输入书名或笔记" items={entries.map(entry => ({
          id: String(entry.id), label: entry.title, keywords: [entry.note],
          onSelect: () => {
            select(entry.id)
            toast('编辑《' + entry.title + '》', 'info', { onClick: () => {
              const latest = latestEntries.current.find(item => item.id === entry.id)
              if (latest) edit(latest)
            } })
          },
        }))} />
    </div>
  )
}
