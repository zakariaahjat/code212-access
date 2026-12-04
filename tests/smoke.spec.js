import { test, expect } from '@playwright/test'

async function login(page, id = 's1') {
  await page.goto('/index.html#/login')
  await page.evaluate(id => { A.login(id) }, id)
  await expect(page.locator('#main-content')).toBeVisible()
  await expect(page.locator('.dash-welcome, .ops')).toBeVisible()
}

test('student dashboard shows progress, checklist, countdown and tour', async ({ page }) => {
  await login(page)
  await expect(page.locator('.ring')).toBeVisible()
  await expect(page.locator('.check-row').first()).toBeVisible()
  await expect(page.locator('#c212tour')).toBeVisible()
  await expect(page.locator('#c212consent')).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflow).toBe(false)
})

test('scenario switcher drives every demo state', async ({ page }) => {
  await login(page)
  for (const [key, status] of [['issued', 'ISS'], ['expired', 'EXPIRED'], ['review', 'REV'], ['rejected', 'REJ']]) {
    await page.selectOption('#c212scn', key)
    await expect(page.locator('#ts')).toContainText('Scenario loaded')
    const state = await page.evaluate(() => {
      const r = DB.reqs.find(x => x.id == 'ACC-2026-90001')
      const a = DB.auths.find(x => x.scenario)
      return { req: r && r.status, auth: a && a.st }
    })
    if (key === 'expired') expect(state.auth).toBe('expired')
    else if (key === 'issued') expect(state.auth).toBe('active')
    else expect(state.req).toBe(status)
  }
})

test('student sees a simplified status and three unique signature QR codes', async ({ page }) => {
  await login(page)
  await page.selectOption('#c212scn', 'issued')
  await page.goto('/index.html#/app/request/ACC-2026-90001')
  await expect(page.locator('#main-content')).toContainText('Completed')
  await expect(page.locator('#main-content')).not.toContainText('Imane Tazi')
  await expect(page.locator('#main-content')).not.toContainText('Workflow history')
  await page.goto('/index.html#/app/auth/AUT-2026-9001')
  const sigs = page.locator('.cert img[alt="Director Code 212"], .cert img[alt="Secretary General"], .cert img[alt="Vice President"]')
  await expect(sigs).toHaveCount(3)
  const srcs = await sigs.evaluateAll(imgs => imgs.map(i => i.getAttribute('src')))
  expect(new Set(srcs).size).toBe(3)
  const portraits = page.locator('.cert .sig-photo')
  await expect(portraits).toHaveCount(3)
  const portraitSrcs = await portraits.evaluateAll(imgs => imgs.map(i => i.getAttribute('src')))
  expect(new Set(portraitSrcs).size).toBe(3)
  expect(await portraits.evaluateAll(imgs => imgs.every(i => i.naturalWidth > 0 && i.naturalWidth === i.naturalHeight))).toBe(true)
  await expect(page.locator('.cert')).not.toContainText('Pr. Rachid Amrani')
})

test('public verification exposes actions and timeline', async ({ page }) => {
  await page.goto('/index.html#/verify/kkvnsrn3u54tdusaw8gnrbnj')
  await expect(page.locator('.verify-actions')).toBeVisible()
  await expect(page.locator('.verify-timeline')).toBeVisible()
  await expect(page.locator('.vt-row')).toHaveCount(7)
  await expect(page.locator('.verify-actions .btn2')).toHaveCount(4)
})

test('notification centre filters, unread mode and read toggle', async ({ page }) => {
  await login(page)
  await page.goto('/index.html#/app/notifs')
  await expect(page.locator('main button', { hasText: 'Unread only' })).toBeVisible()
  await page.locator('main button', { hasText: 'Unread only' }).click()
  await expect(page.locator('main .card')).toBeVisible()
  const toggle = page.locator('main .card .btn2', { hasText: /Mark read|Mark unread/ }).first()
  if (await toggle.count()) await toggle.click()
  await expect(page.locator('main .card')).toBeVisible()
})

test('dark mode persists and privacy mode masks personal data', async ({ page }) => {
  await login(page, 'x1')
  await page.getByLabel('Toggle dark mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goto('/index.html#/app/requests')
  await page.getByLabel('Mask personal data').click()
  await expect(page.locator('.pii-mask').first()).toBeVisible()
})

test('settings adds appearance, privacy, data and audit CSV', async ({ page }) => {
  await login(page, 'x1')
  await page.goto('/index.html#/app/settings')
  await expect(page.locator('.theme-row')).toHaveCount(3)
  await page.locator('main button', { hasText: 'Audit logs' }).click()
  await expect(page.locator('#c212AuditCsv')).toBeVisible()
})

test('Arabic renders RTL without horizontal overflow', async ({ page }) => {
  await login(page)
  await page.evaluate(() => { C212_I18N.set('ar', () => render()) })
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('.scn-lbl')).toHaveText('سيناريو تجريبي')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflow).toBe(false)
})

test('consent and tour can be dismissed and stay dismissed', async ({ page }) => {  await login(page)
  await page.getByRole('button', { name: 'Accept demo storage' }).click()
  await expect(page.locator('#c212consent')).toHaveCount(0)
  await page.getByRole('button', { name: 'Dismiss tour' }).click()
  await expect(page.locator('#c212tour')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('#c212consent')).toHaveCount(0)
  await expect(page.locator('#c212tour')).toHaveCount(0)
})

test('mobile Arabic layout keeps the new header inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  await page.evaluate(() => { C212_I18N.set('ar', () => render()) })
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflow).toBe(false)
})
