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
  DataTable,
  Divider,
  Drawer,
  DropdownMenu,
  ErrorBoundary,
  FloatingActionButton,
  FormField,
  ListCell,
  ListGroup,
  MobileTopBar,
  ModalShell,
  PageHeader,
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
