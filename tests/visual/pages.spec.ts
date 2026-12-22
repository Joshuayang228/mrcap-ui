import { expect, test } from '@playwright/test'
import pkg from '../../package.json' with { type: 'json' }

test('展厅导航、样张与偏好设置', async ({ page }, { project }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: '一级视图' })
  const badge = page.locator('aside').getByText(`v${pkg.version}`, { exact: true }).first()
  await expect(badge).toBeVisible()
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
