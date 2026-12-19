import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'

// 独立进程挂载实际生产 bundle。DOM 模拟负责状态与事件，几何尺寸另用浏览器检查。
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true })
const { window } = dom
globalThis.window = window
for (const key of ['document', 'Node', 'Element', 'HTMLElement', 'HTMLSelectElement', 'Event',
  'MouseEvent', 'KeyboardEvent', 'localStorage', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame']) {
  globalThis[key] = window[key]
}
try {
  const { screen, fireEvent, waitFor } = await import('@testing-library/dom')
  await import(pathToFileURL(process.argv[2]).href)
  const click = async name => fireEvent.click(await screen.findByRole('button', { name }))
  const type = async (name, value) => fireEvent.change(await screen.findByRole('textbox', { name }), { target: { value } })
  await click('新增')
  await type('书名', '   ')
  await screen.findByRole('alert')
  assert.ok(screen.getByRole('button', { name: '保存' }).disabled)
  await type('书名', '测试书目')
  await click('取消')
  await click('继续编辑')
  assert.equal(screen.getByRole('textbox', { name: '书名' }).value, '测试书目')
  await click('保存')
  await screen.findByText('已保存《测试书目》')
  await type('搜索清单', '测试书目')
  await click('模拟加载失败')
  await click('重新加载')
  await screen.findByRole('status', { name: '加载清单中' })
  await click(/测试书目 未读/)
  assert.equal(screen.getByRole('textbox', { name: '搜索清单' }).value, '测试书目')
  fireEvent.click(await screen.findByRole('combobox', { name: '阅读状态' }))
  fireEvent.click(await screen.findByRole('option', { name: '已读' }))
  await click('保存')
  await screen.findByRole('button', { name: /测试书目 已读/ })
  await click('显示设置')
  fireEvent.click(await screen.findByRole('switch', { name: '仅看未读' }))
  await click('阅读清单')
  await click('查看全部')
  await click(/测试书目 已读/)
  await type('书名', '未保存的草稿')
  fireEvent.keyDown(document, { key: 'Escape' })
  await click('放弃修改')
  await waitFor(() => assert.ok(!screen.queryByRole('dialog')))
  assert.ok(screen.getByRole('button', { name: /测试书目 已读/ }))
  assert.ok(!screen.queryByText('未保存的草稿'))
} finally {
  dom.window.close()
}
