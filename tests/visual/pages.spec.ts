import { expect, test } from '@playwright/test'
import pkg from '../../package.json' with { type: 'json' }

test('显示设置里紧凑操作、输入和触区各自保持尺寸', async ({ page }, { project }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '页面组合' }).click()
  await page.getByRole('button', { name: '显示设置' }).click()
  const preview = page.getByRole('region', { name: '紧凑控件预览' })
  const editor = preview.getByRole('textbox', { name: '预览草稿' })
  await preview.scrollIntoViewIfNeeded()
  await expect(editor).toHaveAttribute('rows', '3')
  const restore = preview.getByRole('button', { name: '恢复草稿' })
  await expect(restore).toHaveCSS('font-size', '11px')
  await expect(restore).toHaveCSS('min-height', '30px')
  const submit = preview.getByRole('button', { name: '保存草稿' })
  await expect(submit).toHaveCSS('min-height', project.name === 'desktop' ? '30px' : '37.5px')
  if (project.name === 'touch') {
    await expect(editor).toHaveCSS('font-size', '16px')
    for (const item of [restore, preview.locator('.foundation-select-field'), preview.getByRole('button', { name: '书名', exact: true })]) {
      await expect.poll(() => item.evaluate(el => {
        const r = el.getBoundingClientRect()
        return [-21.5, 21.5].every(dy => el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2 + dy)))
      })).toBe(true)
    }
  }
  await editor.fill('保留这一行')
  await submit.click()
  await editor.fill('临时编辑')
  await restore.click()
  await expect(editor).toHaveValue('保留这一行')
  if (project.name === 'touch') {
    await restore.evaluate(el => el.classList.add('absolute'))
    await expect(restore).toHaveCSS('position', 'absolute')
    await expect.poll(() => restore.evaluate(el => getComputedStyle(el, '::after').height)).toBe('44px')
  }
})

test('主题选择器按容器换列，说明折行时标题仍对齐', async ({ page }, { project }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: '一级视图' }).getByRole('button', { name: '基础组件' }).click()
  await page.getByRole('tab', { name: '选择与切换' }).click()
  const picker = page.getByRole('group', { name: '界面主题' })
  const choices = picker.getByRole('button')
  await expect(choices).toHaveCount(4)
  await picker.evaluate(el => { el.style.width = '18rem' })
  const tops = await choices.evaluateAll(items => items.map(el => el.firstElementChild!.getBoundingClientRect().top))
  expect(tops[0]).toBe(tops[1])
  expect(tops[2]).toBeGreaterThan(tops[0])
  const singleLineTitles = await choices.evaluateAll(items => items.every(el => {
    const header = el.firstElementChild
    if (!header) return false
    const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT)
    const textNodes: Text[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.textContent?.trim()) textNodes.push(node as Text)
    }
    if (textNodes.length !== 1) return false
    const range = document.createRange()
    range.selectNodeContents(textNodes[0])
    const rects = Array.from(range.getClientRects()).filter(r => r.width > 0 && r.height > 0)
    return rects.length > 0 && rects.every(r => Math.abs(r.top - rects[0].top) <= 1)
  }))
  expect(singleLineTitles).toBe(true)
  if (project.name === 'touch') {
    const touchReady = await choices.evaluateAll(items => items.every(el => el.getBoundingClientRect().height >= 44))
    expect(touchReady).toBe(true)
  }
  await picker.evaluate(el => { el.style.width = '13rem' })
  const rows = await choices.evaluateAll(items => items.map(el => el.getBoundingClientRect().top))
  expect(new Set(rows).size).toBe(4)
  await picker.getByRole('button', { name: /曜石/ }).press('Enter')
  await expect(picker.getByRole('button', { pressed: true })).toHaveCount(1)
  await expect(picker.getByRole('button', { pressed: true })).toContainText('曜石')
  await picker.getByRole('button', { name: /瓷青/ }).click()
  await expect(picker.getByRole('button', { pressed: true })).toHaveCount(1)
  await expect(picker.getByRole('button', { pressed: true })).toContainText('瓷青')
})

test('展厅导航、样张与偏好设置', async ({ page }, { project }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: '一级视图' })
  const badge = page.locator('.playground-nav [data-foundation="badge"]').first()
  await expect(badge).toHaveText(`v${pkg.version}`)
  await expect(badge).toBeVisible()
  // 比例数字会让遮罩边缘偏移 1px。校验真实版本后固定基准图采集时的文字宽度。
  await badge.evaluate(el => { el.textContent = 'v0.7.3' })
  const checkWidth = async () => {
    const overflow = await page.locator('main').first().evaluate(el => el.scrollWidth - el.clientWidth)
    expect(overflow).toBe(0)
  }
  const views = { language: '设计语言', components: '基础组件', patterns: '页面组合', rules: '设计规范' }
  for (const [name, title] of Object.entries(views)) {
    const tab = nav.getByRole('button', { name: title })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-current', 'page')
    if (project.name !== 'desktop') {
      expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      expect((await nav.boundingBox())!.height).toBeLessThan(60)
    }
    await checkWidth()
    // 版本由上面的断言单独校验，正常发版无需更新所有页面。
    await expect(page).toHaveScreenshot(name + '.png', { mask: [badge] })
  }
  const controls = page.locator('.playground-preferences button')
  await expect(controls).toHaveCount(7)
  if (project.name !== 'desktop') {
    const touchSized = await controls.evaluateAll(items => items.every(el => {
      const { width, height } = el.getBoundingClientRect()
      return width >= 44 && height >= 44
    }))
    expect(touchSized).toBe(true)
  }
  for (const button of [controls.last(), controls.nth(1)]) {
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  }
  await checkWidth()
  await expect(page).toHaveScreenshot('large-dark.png', { mask: [badge] })
})

test('FloatingMenuItem 仅在粗指针下保障 44px 触控高度，桌面保持紧凑', async ({ page }, { project }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: '一级视图' }).getByRole('button', { name: '基础组件' }).click()
  await page.getByRole('tab', { name: '布局与工具栏' }).click()
  const trigger = page.getByRole('button', { name: '添加工作区内容' })
  await trigger.scrollIntoViewIfNeeded()
  await trigger.click()
  const item = page.locator('[data-foundation="floating-menu-item"]').first()
  await expect(item).toBeVisible()
  if (project.name === 'touch') {
    await expect(item).toHaveCSS('min-height', '44px')
    await expect.poll(() => item.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
  } else {
    await expect.poll(() => item.evaluate(el => el.getBoundingClientRect().height)).toBeLessThan(36)
  }
})
