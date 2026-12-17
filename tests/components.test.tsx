import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  ActionButton,
  Badge,
  CheckboxField,
  Divider,
  ErrorBoundary,
  FormField,
  ModalShell,
  PageHeader,
  Progress,
  ScrollArea,
  SelectField,
  Skeleton,
  Spinner,
  Tag,
  TextField,
  ToastProvider,
  useToast,
} from '../src/index'

afterEach(cleanup)

describe('mrcap-ui 核心组件渲染与交互', () => {
  it('ActionButton 正常触发点击与禁用态', () => {
    const onClick = vi.fn()
    render(<ActionButton onClick={onClick}>提交</ActionButton>)
    fireEvent.click(screen.getByRole('button', { name: '提交' }))
    expect(onClick).toHaveBeenCalledTimes(1)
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
})
