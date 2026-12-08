import { test, expect, type Page } from '@playwright/test'

const cases = [
  'bridge',
  'relay',
  'atlas',
  'bench',
  'dispatch',
  'peak',
  'canary',
  'trace',
  'guard',
  'settle',
]
const proof = async (page: Page, slug: string) => {
  if (process.env.CAPTURE_DEMOS === '1')
    await page.screenshot({
      path: 'docs/screens/' + slug + '.png',
      animations: 'disabled',
      fullPage: true,
    })
}

test('gallery · filtering, empty state and reset', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('a.card')).toHaveCount(10)
  await proof(page, 'gallery')
  await page.getByRole('button', { name: 'AI 交付' }).click()
  await expect(page.locator('.card')).toHaveCount(3)
  await page.getByLabel('搜索项目').fill('BM25')
  await expect(page.locator('.card')).toHaveCount(1)
  await page.getByLabel('搜索项目').fill('ZZZ')
  await page.getByText('清除筛选').click()
  await expect(page.locator('.card')).toHaveCount(10)
})

for (const slug of cases) {
  test(slug + ' · preview, save, alternate case, export and mobile', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/#/' + slug)
    await expect(page.locator('.summary b')).toHaveText('样例预览')
    await expect(page.locator('.endpoint')).toContainText(slug + '/run')
    await proof(page, slug)
    await page.locator('.primary').click()
    await expect(page.locator('.summary b')).toHaveText('已运行')
    await expect(page.locator('.history summary')).toContainText('1')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: '导出结果' }).click()
    expect((await download).suggestedFilename()).toBe(slug + '-result.json')
    await page.locator('.toggle button').last().click()
    await expect(page.locator('.summary b')).toHaveText('样例预览')
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await page.locator('.primary').click()
    await expect(page.locator('.summary b')).toHaveText('已运行')
    await expect(page.locator('.history summary')).toContainText('2')
    expect(errors).toEqual([])
  })
}
test('ERP · import CSV with Chinese headers and export only valid rows', async ({ page }) => {
  await page.goto('/#/bridge')
  await expect(page.locator('.summary b')).toHaveText('样例预览')
  await page.locator('input[type=file]').setInputFiles({
    name: 'batch.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('产品号,入库量,含税单价,仓库\nE-37,2,0.10,北仓\nE-37,4,9.99,北仓'),
  })
  await expect(page.locator('.dirty')).toBeVisible()
  await page.locator('.primary').click()
  await expect(page.locator('.summary')).toContainText('可入库 1 行 · 隔离 1 行')
  await expect(page.locator('.stats')).toContainText('¥0.20')
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: /导出 CSV/ }).click()
  const stream = await (await pending).createReadStream()
  const parts: Buffer[] = []
  for await (const chunk of stream) parts.push(chunk)
  const exported = Buffer.concat(parts).toString('utf8')
  expect(exported.split('\n')).toHaveLength(2)
  expect(exported).toContain('"E-37","北仓","2","10","20"')
})
test('editing and validation do not silently reuse stale results', async ({ page }) => {
  await page.goto('/#/atlas')
  await expect(page.locator('.summary b')).toBeVisible()
  await page.locator('.toggle button').last().click()
  await expect(page.locator('.output .notice')).toBeVisible()
  await page.locator('select').selectOption('staff')
  await expect(page.locator('.dirty')).toBeVisible()
  await page.locator('.primary').click()
  await expect(page.locator('blockquote')).toContainText('L-03')
  await page.locator('.code').click()
  await page.locator('.json').fill('{')
  await page.locator('.primary').click()
  await expect(page.locator('.notice')).toContainText('JSON 格式错误')
  await page.locator('.json').fill('{}')
  await page.locator('.primary').click()
  await expect(page.locator('.notice')).toContainText('字段缺失')
  await expect(page.locator('blockquote')).toHaveCount(0)
})
