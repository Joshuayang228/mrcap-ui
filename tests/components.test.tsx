import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  initMrcapRuntime,
  applyMrcapTheme,
  ActionButton,
  ThemePicker,
  ActionSheet,
  Avatar,
  Badge,
  BottomTabBar,
  CheckboxField,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  DataTable,
  Divider,
  Drawer,
  DropdownMenu,
  ErrorBoundary,
  FloatingActionButton,
  FloatingMenuItem,
  FormField,
  IconButton,
  ListCell,
  ListGroup,
  MobileTopBar,
  ModalShell,
  PageHeader,
  PopoverSurface,
  computeViewportSafePosition,
  Progress,
  RadioGroup,
  ResizeHandle,
  ScrollArea,
  SelectField,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tag,
  TextField,
  ToastProvider,
  useToast,
} from '../src/index'

afterEach(cleanup)

it('主题选择由宿主控制，切换只发出一次请求，不提交父表单，并保持唯一按下态与标题不折行', () => {
  const change = vi.fn()
  const submit = vi.fn()
  const { rerender } = render(<form onSubmit={submit}><ThemePicker compact value="porcelain-blue" onChange={change} /></form>)
  const group = screen.getByRole('group', { name: '界面主题' })
  expect(group.hasAttribute('data-compact')).toBe(true)
  expect(screen.getAllByRole('button')).toHaveLength(4)
  expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1)
  expect(screen.getByRole('button', { pressed: true }).textContent).toContain('瓷青')

  const dark = screen.getByRole('button', { name: '曜石' })
  fireEvent.click(dark)
  expect(change).toHaveBeenCalledExactlyOnceWith('yao-stone')
  expect(submit).not.toHaveBeenCalled()
  expect(dark.getAttribute('aria-pressed')).toBe('false')

  rerender(<ThemePicker value="yao-stone" ariaLabel="外观主题" onChange={change} />)
  const detailedGroup = screen.getByRole('group', { name: '外观主题' })
  expect(detailedGroup.hasAttribute('data-compact')).toBe(false)
  const pressed = screen.getAllByRole('button', { pressed: true })
  expect(pressed).toHaveLength(1)
  expect(pressed[0].textContent).toContain('曜石')
  for (const label of ['瓷青', '曜石', '松烟', '绛紫']) {
    expect(screen.getByText(label).className).toContain('whitespace-nowrap')
  }

  fireEvent.click(screen.getByRole('button', { name: /瓷青/ }))
  expect(change).toHaveBeenLastCalledWith('porcelain-blue')
  expect(change).toHaveBeenCalledTimes(2)
})

it('叠加弹层只在最后一个全局弹窗关闭后恢复宿主滚动', () => {
  const original = document.body.style.overflow
  try {
    document.body.style.overflow = 'auto'
    const view = (open: boolean) => (
      <ModalShell open onClose={vi.fn()} ariaLabel="外层">
        <Drawer open={open} onClose={vi.fn()}>内部</Drawer>
      </ModalShell>
    )
    const { rerender, unmount } = render(view(true))
    expect(document.body.style.overflow).toBe('hidden')
    rerender(view(false))
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).toBe('auto')
  } finally {
    document.body.style.overflow = original
  }
})

it('宿主拒绝访问存储时依然支持主题初始化和切换', () => {
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')!
  const root = document.documentElement
  const before = { ...root.dataset }
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new Error('禁止存储') },
    })
    const dispose = initMrcapRuntime()
    expect(root.dataset.theme).toBe('porcelain-blue')
    expect(applyMrcapTheme('yao-stone')).toBe('yao-stone')
    dispose()
  } finally {
    Object.defineProperty(globalThis, 'localStorage', storage)
    delete root.dataset.theme
    delete root.dataset.fontScale
    Object.assign(root.dataset, before)
  }
})

it('SelectField 跳过禁用分组，确认后原生重置同步可见值', async () => {
  render(<form><SelectField defaultValue="a" name="mode">
    <option value="a">甲</option>
    <optgroup disabled label="不可用"><option value="b">乙</option></optgroup>
    <option value="c">丙</option>
  </SelectField></form>)
  const trigger = screen.getByRole('combobox')
  fireEvent.click(trigger)
  expect(screen.getByRole('option', { name: '乙' }).hasAttribute('disabled')).toBe(true)
  fireEvent.keyDown(trigger, { key: 'ArrowDown' })
  fireEvent.keyDown(trigger, { key: 'Enter' })
  expect(trigger.textContent).toBe('丙')
  const form = trigger.closest('form')!
  expect(new FormData(form).get('mode')).toBe('c')
  await act(async () => form.reset())
  expect(trigger.textContent).toBe('甲')
  expect(new FormData(form).get('mode')).toBe('a')
})

it('嵌套浮层只关闭最上层，禁用 Escape 时保护父级', () => {
  const outer = vi.fn()
  const inner = vi.fn()
  const view = (enabled: boolean) => (
    <ModalShell open onClose={outer} ariaLabel="编辑">
      <Drawer open closeOnEscape={enabled} onClose={inner}>选项</Drawer>
    </ModalShell>
  )
  const { rerender } = render(view(false))
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(inner).not.toHaveBeenCalled()
  expect(outer).not.toHaveBeenCalled()
  rerender(view(true))
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(inner).toHaveBeenCalledTimes(1)
  expect(outer).not.toHaveBeenCalled()
})

it('弹窗菜单使用上层，Esc 保留弹窗，卸载归还焦点', () => {
  const close = vi.fn()
  const { rerender } = render(<button>外部</button>)
  const outside = screen.getByText('外部')
  outside.focus()
  rerender(<><button>外部</button><ModalShell open onClose={close} ariaLabel="编辑">
    <DropdownMenu trigger={<button>更多</button>} items={[{id:'a', label:'选择', onSelect:vi.fn()}]} />
  </ModalShell></>)
  expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)
  fireEvent.click(screen.getByText('更多'))
  expect(screen.getByRole('menu').className).toContain('--z-overlay-select')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('menu')).toBeNull()
  expect(close).not.toHaveBeenCalled()
  rerender(<button>外部</button>)
  expect(document.activeElement).toBe(outside)
})

describe('mrcap-ui 核心组件渲染与交互', () => {
  it('ActionButton 正常触发点击与禁用态', () => {
    const onClick = vi.fn()
    const { rerender } = render(<ActionButton onClick={onClick}>提交</ActionButton>)
    fireEvent.click(screen.getByRole('button', { name: '提交' }))
    for (const props of [{ disabled: true }, { busy: true }]) {
      rerender(<ActionButton {...props} onClick={onClick}>提交</ActionButton>)
      fireEvent.click(screen.getByRole('button'))
    }
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('Switch 只提交目标值，由宿主控制状态，禁用后不触发', () => {
    const onChange = vi.fn()
    const view = (checked: boolean, disabled = false) => (
      <Switch label="展示理由" checked={checked} disabled={disabled} onChange={onChange} />
    )
    const { rerender } = render(view(true))
    const toggle = screen.getByRole('switch', { name: '展示理由' })
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    rerender(view(false))
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(toggle)
    rerender(view(false, true))
    fireEvent.click(toggle)
    expect(onChange.mock.calls).toEqual([[false], [true]])
  })

  it('TextField 受控编辑保留原值，宿主可回填和清空', () => {
    const onChange = vi.fn()
    const view = (value: string) => <TextField aria-label="模型名称" value={value} onChange={onChange} />
    const { rerender } = render(view('原值'))
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: '模型名称' })
    fireEvent.change(input, { target: { value: '新值' } })
    expect(onChange).toHaveBeenCalledOnce()
    expect(input.value).toBe('原值')
    rerender(view('新值'))
    expect(input.value).toBe('新值')
    rerender(view(''))
    expect(input.value).toBe('')
  })

  it('SelectField 渲染 combobox 触发器并能通过 Portal 菜单切换选项', () => {
    const onChange = vi.fn()
    render(
      <SelectField aria-label="选择主题" value="porcelain-blue" onChange={onChange}>
        <option value="porcelain-blue">瓷青</option>
        <option value="yao-stone">曜石</option>
      </SelectField>,
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger.textContent).toContain('瓷青')
    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('option', { name: '曜石' }))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('FormField 自动生成并关联 aria-describedby 与错误提示', () => {
    render(
      <FormField label="用户名" required error="不能为空">
        {({ controlId, describedBy }) => (
          <TextField id={controlId} aria-describedby={describedBy} />
        )}
      </FormField>,
    )
    const input = screen.getByLabelText(/用户名/)
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toBe('不能为空')
    expect(input.getAttribute('aria-describedby')).toContain(alert.id)
  })

  it('ToastProvider 与 useToast 可弹出提示', () => {
    function Trigger() {
      const { toast } = useToast()
      return <button type="button" onClick={() => toast('保存成功', 'success')}>触发</button>
    }
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: '触发' }))
    expect(screen.getByRole('status').textContent).toContain('保存成功')
  })

  it('ModalShell 渲染 dialog 并响应 Escape 关闭', () => {
    const onClose = vi.fn()
    render(
      <ModalShell open onClose={onClose} ariaLabel="测试弹窗">
        弹窗内容
      </ModalShell>,
    )
    expect(screen.getByRole('dialog')).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('扶正的新组件（Spinner / Skeleton / Progress / Tag / Divider / ScrollArea / PageHeader）正常渲染', () => {
    const onRemove = vi.fn()
    const { container } = render(
      <div>
        <PageHeader title="标题" subtitle="副标题" />
        <Spinner showLabel label="加载中" />
        <Skeleton variant="text" lines={2} />
        <Progress label="进度" value={42} showValue />
        <Tag onRemove={onRemove}>标签A</Tag>
        <Divider label="分割" />
        <ScrollArea>内容区</ScrollArea>
      </div>,
    )
    expect(screen.getByRole('heading', { name: '标题' })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('加载中')
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('42')
    fireEvent.click(screen.getByRole('button', { name: '移除标签' }))
    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(container.querySelector('[data-foundation="scroll-area"]')).toBeTruthy()
  })

  it('ErrorBoundary 捕获渲染异常并展示恢复界面', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Boom(): never {
      throw new Error('boom')
    }
    render(
      <ErrorBoundary title="出错了">
        <Boom />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert').textContent).toContain('出错了')
    spy.mockRestore()
  })

  it('2.0 成品默认态：TextField 默认 outlined + leadingIcon，CheckboxField 支持 label，Badge 支持 warning，ActionButton 支持 busy', () => {
    render(
      <div>
        <TextField aria-label="默认框" leadingIcon={<span data-testid="lead-icon">S</span>} />
        <CheckboxField label="记住我" defaultChecked />
        <Badge tone="warning">待确认</Badge>
        <ActionButton busy busyLabel="保存中">保存</ActionButton>
      </div>,
    )
    const input = screen.getByLabelText('默认框')
    expect(input.className).toContain('foundation-text-field-outlined')
    expect(screen.getByTestId('lead-icon')).toBeTruthy()
    expect(screen.getByLabelText('记住我')).toBeTruthy()
    expect(screen.getByText('待确认')).toBeTruthy()
    const busyBtn = screen.getByRole('button')
    expect(busyBtn.hasAttribute('disabled')).toBe(true)
    expect(busyBtn.textContent).toContain('保存中')
  })

  it('v0.3.0 新增 10 组件（DropdownMenu / Combobox / CommandPalette / Drawer / Avatar / RadioGroup / Slider / DataTable）正常交互', () => {
    const onMenuSelect = vi.fn()
    const onComboChange = vi.fn()
    const onRadioChange = vi.fn()
    const onSliderChange = vi.fn()
    const onCmdSelect = vi.fn()
    const onDrawerClose = vi.fn()

    render(
      <div>
        <DropdownMenu
          trigger={<ActionButton>更多操作</ActionButton>}
          items={[{ id: 'a', label: '复制链接', onSelect: onMenuSelect }]}
        />
        <Combobox
          ariaLabel="选择框架"
          value="react"
          onChange={onComboChange}
          options={[
            { value: 'react', label: 'React 19' },
            { value: 'vite', label: 'Vite 6' },
          ]}
        />
        <Avatar name="瓶盖先生" status="online" />
        <RadioGroup
          ariaLabel="部署方式"
          value="local"
          onChange={onRadioChange}
          options={[
            { value: 'local', label: '本地' },
            { value: 'cloud', label: '云端' },
          ]}
        />
        <Slider label="音量" value={50} onChange={onSliderChange} unit="%" />
        <DataTable
          columns={[{ key: 'name', header: '名称', render: (r) => r.name }]}
          data={[{ id: '1', name: 'OpenMigo' }]}
          getRowKey={(r) => r.id}
        />
        <CommandPalette
          open
          onClose={() => {}}
          items={[{ id: 'new', label: '新建项目', onSelect: onCmdSelect }]}
        />
        <Drawer open onClose={onDrawerClose} side="bottom" title="底部抽屉">
          抽屉内容
        </Drawer>
      </div>,
    )

    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    fireEvent.click(screen.getByRole('menuitem', { name: '复制链接' }))
    expect(onMenuSelect).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('combobox', { name: '选择框架' }))
    fireEvent.click(screen.getByRole('option', { name: 'Vite 6' }))
    expect(onComboChange).toHaveBeenCalledWith('vite')

    fireEvent.click(screen.getByLabelText('云端'))
    expect(onRadioChange).toHaveBeenCalledWith('cloud')

    expect(screen.getByText('OpenMigo')).toBeTruthy()
    expect(screen.getByText('抽屉内容')).toBeTruthy()
  })

  it('移动端字号变化时，热区和行高使用独立尺寸变量', () => {
    render(
      <>
        <MobileTopBar title="偏好" onBack={vi.fn()} />
        <ListGroup>
          <ListCell title="播报" trailing={<Switch checked label="播报" onChange={vi.fn()} />} />
          <ListCell title="提醒" subtitle="每天" />
        </ListGroup>
        <ActionButton size="xl">确认</ActionButton>
      </>,
    )
    expect(screen.getByRole('button', { name: '返回' }).style.width).toBe('var(--mobile-touch)')
    const row = screen.getByRole('switch').closest('[data-foundation="list-cell"]')
    expect(row?.tagName).toBe('DIV')
    expect(row?.className).toContain('min-h-[var(--mobile-row)]')
    expect(screen.getByText('每天').closest('[data-foundation="list-cell"]')?.className)
      .toContain('min-h-[var(--mobile-row-detail)]')
    expect(screen.getByRole('button', { name: '确认' }).className).toContain('min-h-[var(--mobile-button)]')
  })

  it('菜单局限于预览区，取消与 Escape 不执行操作', () => {
    const close = vi.fn()
    const select = vi.fn()
    const { container } = render(
      <ActionSheet contained open onClose={close} actions={[{ id: 'share', label: '分享', onSelect: select }]} />,
    )
    expect(container.contains(screen.getByRole('dialog'))).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: '取消' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(close).toHaveBeenCalledTimes(2)
    expect(select).not.toHaveBeenCalled()
  })

  it.each([['compact', 'max-h-[50%]'], ['half', 'h-[55%]'], ['tall', 'h-[82%]']] as const)(
    '局部抽屉按容器高度计算 %s 档',
    (detent, height) => {
      const { container } = render(
        <Drawer contained open side="bottom" detent={detent} title="场景" onClose={vi.fn()}>选项</Drawer>,
      )
      const panel = screen.getByRole('dialog')
      expect(container.contains(panel)).toBe(true)
      expect(panel.className).toContain(height)
    },
  )

  it('v0.4.0 移动端套件（MobileTopBar / BottomTabBar / ActionSheet / ListGroup & ListCell / FAB）正常交互', () => {
    const onBack = vi.fn()
    const onTab = vi.fn()
    const onAction = vi.fn()
    const onCell = vi.fn()
    const onFab = vi.fn()

    render(
      <div>
        <MobileTopBar title="移动端页面" onBack={onBack} />
        <ListGroup title="设置">
          <ListCell title="主题设置" value="瓷青" showArrow onClick={onCell} />
        </ListGroup>
        <FloatingActionButton icon={<span>+</span>} label="新建" onClick={onFab} />
        <BottomTabBar
          activeId="home"
          onSelect={onTab}
          items={[
            { id: 'home', label: '首页', icon: <span>H</span> },
            { id: 'me', label: '我的', icon: <span>M</span>, badge: 5 },
          ]}
        />
        <ActionSheet
          open
          onClose={() => {}}
          title="操作菜单"
          actions={[{ id: 'share', label: '分享链接', onSelect: onAction }]}
        />
      </div>,
    )

    fireEvent.click(screen.getByRole('button', { name: '返回' }))
    expect(onBack).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: /主题设置/ }))
    expect(onCell).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: '新建' }))
    expect(onFab).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: /我的/ }))
    expect(onTab).toHaveBeenCalledWith('me')

    fireEvent.click(screen.getByRole('button', { name: '分享链接' }))
    expect(onAction).toHaveBeenCalledTimes(1)
  })
})

it('行内操作与行主操作独立，键盘只激活当前行', () => {
  const row = vi.fn()
  const edit = vi.fn()
  render(<DataTable data={['记录']} getRowKey={value => value} onRowClick={row}
    columns={[{ key: 'name', header: '名称', render: value => <>
      <span>{value}</span><button onClick={edit}><span>编辑</span></button>
      <a href="#detail">详情</a><label><input type="checkbox" />选择</label>
    </> }]} />)
  fireEvent.click(screen.getByText('编辑'))
  fireEvent.click(screen.getByText('详情'))
  fireEvent.click(screen.getByText('选择'))
  fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
  expect(edit).toHaveBeenCalledTimes(1)
  expect(row).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('记录'))
  const record = screen.getAllByRole('row')[1]
  record.focus()
  expect(document.activeElement).toBe(record)
  for (const key of ['Enter', ' ']) fireEvent.keyDown(record, { key })
  expect(row).toHaveBeenCalledTimes(3)
})

it('命令按 ID 跟随重排，删除后回退并支持空列表恢复', () => {
  const run = vi.fn()
  const view = (ids: string[]) => <CommandPalette open onClose={() => {}}
    items={ids.map(id => ({ id, label: id, onSelect: () => run(id) }))} />
  const { rerender } = render(view(['A', 'B']))
  const input = screen.getByRole('textbox')
  const enter = () => fireEvent.keyDown(input, { key: 'Enter' })
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  rerender(view(['B', 'A']))
  enter()
  rerender(view(['A']))
  expect(screen.getByRole('option', { selected: true }).id).toBe(input.getAttribute('aria-activedescendant'))
  enter()
  rerender(view([]))
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  enter()
  rerender(view(['C']))
  enter()
  expect(run.mock.calls).toEqual([['B'], ['A'], ['C']])
})

it('分栏手柄只响应对应轴，Shift 微调，每次按键独立结束', () => {
  const resize = vi.fn()
  const end = vi.fn()
  const { rerender } = render(<ResizeHandle onResize={resize} onResizeEnd={end} />)
  const handle = screen.getByRole('separator')
  fireEvent.keyDown(handle, { key: 'ArrowUp' })
  fireEvent.keyDown(handle, { key: 'ArrowRight' })
  fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true })
  rerender(<ResizeHandle orientation="horizontal" onResize={resize} onResizeEnd={end} />)
  fireEvent.keyDown(handle, { key: 'ArrowLeft' })
  fireEvent.keyDown(handle, { key: 'ArrowDown', shiftKey: true })
  fireEvent.keyDown(handle, { key: 'ArrowUp' })
  expect(resize.mock.calls).toEqual([[10], [-1], [1], [-10]])
  expect(end).toHaveBeenCalledTimes(4)
})

it('通知操作与关闭独立，焦点停留暂停计时，离开后恢复', () => {
  vi.useFakeTimers()
  try {
    const run = vi.fn()
    function Demo() {
      const { toast } = useToast()
      return <button onClick={() => toast('查看', 'info', { onClick: run, durationMs: 1000 })}>触发</button>
    }
    render(<ToastProvider><Demo /></ToastProvider>)
    const trigger = screen.getByText('触发')
    fireEvent.click(trigger)
    const action = screen.getByRole('button', { name: '查看' })
    act(() => action.focus())
    act(() => vi.advanceTimersByTime(3000))
    fireEvent.click(action)
    fireEvent.click(screen.getByRole('button', { name: '关闭通知' }))
    expect(run).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('status')).toBeNull()
    fireEvent.click(trigger)
    act(() => screen.getByRole('button', { name: '关闭通知' }).focus())
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByRole('status')).toBeTruthy()
    act(() => trigger.focus())
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.queryByRole('status')).toBeNull()
  } finally {
    vi.useRealTimers()
  }
})

it('多条通知陆续触发时，不重置既有通知的倒计时', () => {
  vi.useFakeTimers()
  try {
    function Demo() {
      const { toast } = useToast()
      return (
        <>
          <button onClick={() => toast('第一条', 'info', { durationMs: 1000 })}>发一</button>
          <button onClick={() => toast('第二条', 'info', { durationMs: 4000 })}>发二</button>
        </>
      )
    }
    render(<ToastProvider><Demo /></ToastProvider>)
    fireEvent.click(screen.getByText('发一'))
    act(() => vi.advanceTimersByTime(700))
    fireEvent.click(screen.getByText('发二'))
    // 第一条原本仅剩 300ms + 320ms 退场，若被重置则不会在 700ms 内消失
    act(() => vi.advanceTimersByTime(700))
    expect(screen.queryByText('第一条')).toBeNull()
    expect(screen.getByText('第二条')).toBeTruthy()
  } finally {
    vi.useRealTimers()
  }
})

it('嵌套弹窗与抽屉按深度提权在 modal 区间，严格让位于 overlay-select', () => {
  render(
    <ModalShell open onClose={vi.fn()} ariaLabel="外层弹窗">
      <Drawer open onClose={vi.fn()} title="内层抽屉">
        <ModalShell open onClose={vi.fn()} ariaLabel="最内弹窗">内容</ModalShell>
      </Drawer>
    </ModalShell>,
  )
  const drawerBackdrop = document.querySelector('[data-foundation="drawer-backdrop"]') as HTMLElement
  expect(drawerBackdrop.style.zIndex).toBe('calc(var(--z-modal) + 1)')
  const innerModalBackdrop = screen.getByRole('dialog', { name: '最内弹窗' }).parentElement as HTMLElement
  expect(innerModalBackdrop.style.zIndex).toBe('calc(var(--z-modal) + 2)')
})

it('SelectField 展开期间异步更新选项时实时刷新列表', () => {
  function Demo({ items }: { items: string[] }) {
    return (
      <SelectField aria-label="模型" defaultValue={items[0]}>
        {items.map((item) => <option key={item} value={item}>{item}</option>)}
      </SelectField>
    )
  }
  const { rerender } = render(<Demo items={['gpt-4o']} />)
  fireEvent.click(screen.getByRole('combobox', { name: '模型' }))
  expect(screen.getByRole('option', { name: 'gpt-4o' })).toBeTruthy()
  rerender(<Demo items={['gpt-4o', 'claude-sonnet']} />)
  expect(screen.getByRole('option', { name: 'claude-sonnet' })).toBeTruthy()
})

it('SelectField 菜单重排后按值保留高亮，宿主拒绝变更时保持原标签', async () => {
  const changed = vi.fn()
  const view = (items: string[]) => (
    <SelectField aria-label="语言" value="甲" onChange={event => changed(event.target.value)}>
      {items.map(item => <option key={item} value={item}>{item}</option>)}
    </SelectField>
  )
  const { rerender } = render(view(['甲', '乙', '丙']))
  const trigger = screen.getByRole('combobox', { name: '语言' })
  fireEvent.click(trigger)
  fireEvent.keyDown(trigger, { key: 'ArrowDown' })
  rerender(view(['乙', '丙', '甲']))
  await act(async () => { fireEvent.keyDown(trigger, { key: 'Enter' }) })
  expect(changed.mock.calls).toEqual([['乙']])
  expect(trigger.textContent).toBe('甲')
})

it('SelectField 禁用后关闭，重新启用不恢复旧菜单', () => {
  const view = (disabled: boolean) => <SelectField disabled={disabled}><option>A</option></SelectField>
  const { rerender } = render(view(false))
  fireEvent.click(screen.getByRole('combobox'))
  expect(screen.getByRole('listbox')).toBeTruthy()
  rerender(view(true))
  expect(screen.queryByRole('listbox')).toBeNull()
  rerender(view(false))
  expect(screen.queryByRole('listbox')).toBeNull()
})

it('Combobox 跳过禁用项，刷新列表后可确认，关闭时还原焦点', () => {
  const change = vi.fn()
  const view = (labels: string[]) => <Combobox value="" onChange={change}
    options={labels.map(label => ({ value: label, label, disabled: label === 'B' }))} />
  const { rerender } = render(view(['A', 'B', 'C']))
  const trigger = screen.getByRole('combobox')
  fireEvent.click(trigger)
  const input = screen.getByRole('textbox')
  input.focus()
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  expect(screen.getByText('C').closest('button')?.hasAttribute('data-highlighted')).toBe(true)
  rerender(view(['B', 'D']))
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(change).toHaveBeenCalledWith('D')
  expect(document.activeElement).toBe(trigger)
  fireEvent.click(trigger)
  screen.getByRole('textbox').focus()
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' })
  expect(document.activeElement).toBe(trigger)
})

describe('OpenMigo 对照七组件行为回归与边界保护', () => {
  it('ActionButton 保护默认 md 尺寸与非提交契约，busy 暴露 aria-busy', () => {
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault())
    const { rerender } = render(
      <form onSubmit={submit}>
        <ActionButton>操作</ActionButton>
        <ActionButton type="submit" size="sm" padding="none">保存</ActionButton>
      </form>,
    )
    const defaultBtn = screen.getByRole('button', { name: '操作' })
    expect(defaultBtn.getAttribute('data-action-size')).toBe('md')
    expect(defaultBtn.getAttribute('data-action-padding')).toBe('default')
    expect(defaultBtn.getAttribute('aria-busy')).toBeNull()
    fireEvent.click(defaultBtn)
    expect(submit).not.toHaveBeenCalled()

    const submitBtn = screen.getByRole('button', { name: '保存' })
    expect(submitBtn.getAttribute('data-action-size')).toBe('sm')
    expect(submitBtn.getAttribute('data-action-padding')).toBe('none')
    fireEvent.click(submitBtn)
    expect(submit).toHaveBeenCalledTimes(1)

    rerender(<ActionButton busy busyLabel="提交中…">操作</ActionButton>)
    const busyBtn = screen.getByRole('button', { name: '提交中…' })
    expect(busyBtn.hasAttribute('disabled')).toBe(true)
    expect(busyBtn.getAttribute('aria-busy')).toBe('true')
  })

  it('IconButton 统一无障碍名称、固定尺寸、44px 触控变量与禁用态', () => {
    const click = vi.fn()
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault())
    const ref = { current: null as HTMLButtonElement | null }
    const { rerender } = render(
      <form onSubmit={submit}>
        <IconButton ref={ref} label="刷新列表" onClick={click}><span>R</span></IconButton>
        <IconButton label="返回" title="" size={44} onClick={click}><span>B</span></IconButton>
      </form>,
    )
    const refresh = screen.getByRole('button', { name: '刷新列表' })
    expect(ref.current).toBe(refresh)
    expect(refresh.getAttribute('title')).toBe('刷新列表')
    expect(refresh.style.width).toBe('28px')
    expect(refresh.style.height).toBe('28px')
    fireEvent.click(refresh)
    expect(click).toHaveBeenCalledTimes(1)
    expect(submit).not.toHaveBeenCalled()

    const back = screen.getByRole('button', { name: '返回' })
    expect(back.getAttribute('title')).toBe('')
    expect(back.style.width).toBe('var(--mobile-touch)')
    expect(back.style.height).toBe('var(--mobile-touch)')

    rerender(<IconButton label="刷新列表" disabled onClick={click}><span>R</span></IconButton>)
    fireEvent.click(screen.getByRole('button', { name: '刷新列表' }))
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('ModalShell 在 StrictMode 下含 autoFocus 子节点仍保持内部聚焦、关闭归焦，且 Tab 陷阱跳过禁用项', () => {
    const close = vi.fn()
    const view = (open: boolean) => (
      <StrictMode>
        <button type="button">打开设置</button>
        <button type="button">次级入口</button>
        <ModalShell open={open} onClose={close} ariaLabel="设置">
          <input aria-label="密钥" autoFocus />
          <button type="button" disabled tabIndex={0}>已禁用</button>
          <button type="button">确定</button>
        </ModalShell>
      </StrictMode>
    )
    const { rerender } = render(view(false))
    const trigger = screen.getByRole('button', { name: '打开设置' })
    const secondTrigger = screen.getByRole('button', { name: '次级入口' })
    trigger.focus()
    expect(document.activeElement).toBe(trigger)

    rerender(view(true))
    const input = screen.getByRole('textbox', { name: '密钥' })
    const disabledBtn = screen.getByRole('button', { name: '已禁用' })
    const confirmBtn = screen.getByRole('button', { name: '确定' })
    expect(document.activeElement).toBe(input)

    // JSDOM 无布局引擎，为可见元素提供非空矩形以验证 Tab 陷阱跳过带 tabIndex 的禁用按钮
    for (const el of [input, disabledBtn, confirmBtn]) {
      vi.spyOn(el, 'getClientRects').mockReturnValue([new DOMRect(0, 0, 80, 32)] as unknown as DOMRectList)
    }
    confirmBtn.focus()
    fireEvent.keyDown(confirmBtn, { key: 'Tab' })
    expect(document.activeElement).toBe(input)
    fireEvent.keyDown(input, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(confirmBtn)

    rerender(view(false))
    expect(document.activeElement).toBe(trigger)

    // 换用第二个触发器重开再关闭，应归还到最新触发器而非旧引用
    secondTrigger.focus()
    rerender(view(true))
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: '密钥' }))
    rerender(view(false))
    expect(document.activeElement).toBe(secondTrigger)
  })

  it('ModalShell 遮罩与 Escape 开关可控，点击内容区不误关', () => {
    const close = vi.fn()
    const view = (allow: boolean) => (
      <ModalShell open onClose={close} ariaLabel="受保护" closeOnBackdrop={allow} closeOnEscape={allow} testId="modal-bg">
        <button type="button">内部按钮</button>
      </ModalShell>
    )
    const { rerender } = render(view(false))
    fireEvent.mouseDown(screen.getByTestId('modal-bg'))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(close).not.toHaveBeenCalled()

    rerender(view(true))
    fireEvent.mouseDown(screen.getByRole('button', { name: '内部按钮' }))
    expect(close).not.toHaveBeenCalled()
    fireEvent.mouseDown(screen.getByTestId('modal-bg'))
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('ConfirmDialog 遵守禁用确认、保护策略与回调分流', () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()
    const { rerender } = render(
      <ConfirmDialog
        open
        tone="danger"
        title="删除记录"
        description="删除后不可撤销"
        footerLeft="共 3 项"
        confirmLabel="彻底删除"
        cancelLabel="暂不删除"
        confirmDisabled
        closeOnBackdrop={false}
        closeOnEscape={false}
        testId="confirm-bg"
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    )
    expect(screen.getByRole('dialog', { name: '删除记录' })).toBeTruthy()
    expect(screen.getByText('删除后不可撤销')).toBeTruthy()
    expect(screen.getByText('共 3 项')).toBeTruthy()

    const confirmBtn = screen.getByRole('button', { name: '彻底删除' })
    expect(confirmBtn.hasAttribute('disabled')).toBe(true)
    fireEvent.click(confirmBtn)
    fireEvent.mouseDown(screen.getByTestId('confirm-bg'))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onConfirm).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '暂不删除' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(
      <ConfirmDialog
        open
        tone="danger"
        title="删除记录"
        confirmLabel="彻底删除"
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: '彻底删除' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('PopoverSurface 嵌套子菜单提权且逐层 Escape，外部点击区分容器内外', () => {
    const flipped = computeViewportSafePosition(
      { top: 100, right: 380, bottom: 130, left: 320 },
      { width: 200, estimatedHeight: 160, preferredSide: 'right', viewport: { width: 400, height: 600 } },
    )
    expect(flipped.side).toBe('left')
    expect(flipped.left).toBeLessThanOrEqual(400 - 200 - 12)

    const closeOuter = vi.fn()
    const closeInner = vi.fn()
    const onItem = vi.fn()
    const containerRef = { current: null as HTMLDivElement | null }

    const view = (innerOpen: boolean) => (
      <div>
        <button type="button">页面外部</button>
        <div ref={(el) => { containerRef.current = el }}>
          <button type="button">触发容器</button>
          <PopoverSurface open onClose={closeOuter} containerRef={containerRef} role="menu" ariaLabel="主菜单">
            <FloatingMenuItem
              role="menuitemradio"
              ariaChecked
              active
              description="当前激活"
              trailing={<span>⌘1</span>}
              onClick={onItem}
            >
              主菜单项
            </FloatingMenuItem>
            <FloatingMenuItem disabled danger onClick={onItem}>禁用危险项</FloatingMenuItem>
            <PopoverSurface open={innerOpen} onClose={closeInner} portal role="menu" ariaLabel="子菜单">
              <FloatingMenuItem onClick={onItem}>子菜单动作</FloatingMenuItem>
            </PopoverSurface>
          </PopoverSurface>
        </div>
      </div>
    )

    const { rerender } = render(view(true))
    const submenu = screen.getByRole('menu', { name: '子菜单' })
    expect(submenu.className).toContain('--z-overlay-select')
    const subAction = screen.getByRole('menuitem', { name: '子菜单动作' })
    expect(subAction.getAttribute('data-foundation')).toBe('floating-menu-item')

    // 点击子菜单内部不关闭父弹层
    fireEvent.mouseDown(subAction)
    fireEvent.click(subAction)
    expect(onItem).toHaveBeenCalledTimes(1)
    expect(closeOuter).not.toHaveBeenCalled()

    // 禁用菜单项不触发点击
    fireEvent.click(screen.getByRole('menuitem', { name: '禁用危险项' }))
    expect(onItem).toHaveBeenCalledTimes(1)

    // 首次 Escape 仅关子菜单，二次 Escape 关闭父弹层
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(closeInner).toHaveBeenCalledTimes(1)
    expect(closeOuter).not.toHaveBeenCalled()

    rerender(view(false))
    fireEvent.mouseDown(screen.getByRole('button', { name: '触发容器' }))
    expect(closeOuter).not.toHaveBeenCalled()
    fireEvent.mouseDown(screen.getByRole('button', { name: '页面外部' }))
    expect(closeOuter).toHaveBeenCalledTimes(1)
  })

  it('SelectField 转发 FormField 无障碍属性，保留原生 select 真实事件契约，收起态首次 ↓ 展开定位当前项', () => {
    const selectRef = { current: null as HTMLSelectElement | null }
    const events: Array<{ type: string; tag: string; value: string; count: number }> = []
    const record = (type: string) => (e: React.SyntheticEvent<HTMLSelectElement>) => {
      events.push({
        type,
        tag: e.currentTarget.tagName,
        value: e.currentTarget.value,
        count: e.currentTarget.options.length,
      })
    }
    render(
      <>
        <FormField label="模型" required error="必须选择模型">
          {({ controlId, describedBy }) => (
            <SelectField
              ref={selectRef}
              id={controlId}
              aria-describedby={describedBy}
              aria-invalid
              required
              title="选择模型"
              autoFocus
              onFocus={record('focus')}
              onBlur={record('blur')}
              onKeyDown={record('keydown')}
              defaultValue="a"
            >
              <option value="a">模型甲</option>
              <option value="b" disabled>模型乙</option>
              <option value="c">模型丙</option>
            </SelectField>
          )}
        </FormField>
        <span id="ext-label">外部标题</span>
        <SelectField aria-labelledby="ext-label" tabIndex={-1} defaultValue="x">
          <option value="x">选项X</option>
        </SelectField>
      </>,
    )
    const trigger = screen.getByRole('combobox', { name: /模型/ })
    const alert = screen.getByRole('alert')
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute('aria-describedby')).toContain(alert.id)
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    expect(trigger.getAttribute('aria-required')).toBe('true')
    expect(trigger.getAttribute('title')).toBe('选择模型')

    // 收起态按 ↓ 仅展开并定位当前值（不伪造 HTMLSelectElement 按钮事件）；再按 ↓ 跳过禁用项，Enter 确认
    fireEvent.focus(trigger)
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    expect(screen.getByRole('listbox')).toBeTruthy()
    expect(trigger.getAttribute('aria-activedescendant')).toBe(screen.getByRole('option', { name: '模型甲' }).id)
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    fireEvent.keyDown(trigger, { key: 'Enter' })
    expect(trigger.textContent).toBe('模型丙')
    fireEvent.blur(trigger)
    expect(events).toEqual([])

    // 原生 <select> 事件保留真实 HTMLSelectElement currentTarget（value / options 准确）
    expect(selectRef.current).toBeInstanceOf(HTMLSelectElement)
    fireEvent.focus(selectRef.current!)
    fireEvent.keyDown(selectRef.current!, { key: 'ArrowDown' })
    fireEvent.blur(selectRef.current!)
    expect(events).toEqual([
      { type: 'focus', tag: 'SELECT', value: 'c', count: 3 },
      { type: 'keydown', tag: 'SELECT', value: 'c', count: 3 },
      { type: 'blur', tag: 'SELECT', value: 'c', count: 3 },
    ])

    const labelledTrigger = screen.getByRole('combobox', { name: '外部标题' })
    expect(labelledTrigger.tabIndex).toBe(-1)
    fireEvent.click(labelledTrigger)
    expect(screen.getByRole('listbox', { name: '外部标题' })).toBeTruthy()
  })

  it('PopoverSurface 内的 SelectField 点选选项不误关父弹层，点父弹层空白可收起下拉，Escape 逐层退出', () => {
    const closePopover = vi.fn()
    const onChange = vi.fn()
    render(
      <PopoverSurface open onClose={closePopover} role="dialog" ariaLabel="筛选面板">
        <button type="button">面板内其他区域</button>
        <SelectField aria-label="排序" defaultValue="new" onChange={onChange}>
          <option value="new">最新</option>
          <option value="hot">最热</option>
        </SelectField>
      </PopoverSurface>,
    )
    const trigger = screen.getByRole('combobox', { name: '排序' })
    fireEvent.click(trigger)
    const hotOption = screen.getByRole('option', { name: '最热' })
    fireEvent.mouseDown(hotOption)
    fireEvent.click(hotOption)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(trigger.textContent).toBe('最热')
    expect(closePopover).not.toHaveBeenCalled()

    // 展开后点击父弹层内其他区域：应仅收起 SelectField，父 PopoverSurface 保持打开
    fireEvent.click(trigger)
    expect(screen.getByRole('listbox')).toBeTruthy()
    fireEvent.mouseDown(screen.getByRole('button', { name: '面板内其他区域' }))
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(closePopover).not.toHaveBeenCalled()

    // 再次展开后按 Escape 仅关闭 SelectField，父 PopoverSurface 保留
    fireEvent.click(trigger)
    expect(screen.getByRole('listbox')).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(closePopover).not.toHaveBeenCalled()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(closePopover).toHaveBeenCalledTimes(1)
  })
})
