import { test, expect } from '@playwright/test'

test('administrator searches for an account and confirms mentor assignment in the UI', async ({ page }) => {
  const email = `mentor-assignment-${crypto.randomUUID()}@example.com`
  const csrf = await (await page.request.get('/api/auth/csrf')).json()
  const headers = { [csrf.headerName]: csrf.token }
  expect((await page.request.post('/api/auth/register', {
    headers, data: { email, password: 'long-password-123' },
  })).status()).toBe(201)

  const adminCsrf = await (await page.request.get('/api/auth/csrf')).json()
  const login = await page.request.post('/api/auth/login', {
    headers: { [adminCsrf.headerName]: adminCsrf.token },
    data: { email: 'browser-admin@example.test', password: 'test-only-password-123' },
  })
  expect(login.ok(), 'Run with npm run test:e2e:isolated to prepare the test administrator').toBeTruthy()

  await page.goto('/')
  await page.getByRole('button', { name: 'Nastavitve' }).click()
  await expect(page.getByRole('button', { name: 'Upravljanje mentorji' })).toBeVisible()
  await page.getByRole('button', { name: 'Upravljanje mentorji' }).click()
  await expect(page.getByRole('heading', { name: 'Dodelitev mentorja.' })).toBeVisible()

  await page.getByLabel('E-poštni naslov računa').fill(`missing-${email}`)
  await page.getByRole('button', { name: 'Poišči račun' }).click()
  await expect(page.getByRole('status')).toContainText('ni zadetkov')

  await page.getByLabel('E-poštni naslov računa').fill(email)
  await page.getByRole('button', { name: 'Poišči račun' }).click()
  const result = page.getByRole('region', { name: 'Najdeni račun' })
  await expect(result).toContainText(email)
  await expect(result).toContainText('USER')
  await result.getByRole('button', { name: 'Dodeli vlogo mentorja' }).click()
  await expect(result.getByRole('group', { name: 'Potrditev dodelitve mentorja' })).toBeVisible()
  await result.getByRole('button', { name: 'Potrdi dodelitev' }).click()
  await expect(result).toContainText('MENTOR')
  await expect(page.getByRole('status')).toContainText('ob naslednji prijavi')
  await expect(result.getByRole('button', { name: 'Dodeli vlogo mentorja' })).toHaveCount(0)

  const repeatCsrf = await (await page.request.get('/api/auth/csrf')).json()
  const repeat = await page.request.post('/api/admin/accounts/mentor', {
    headers: { [repeatCsrf.headerName]: repeatCsrf.token }, data: { email, confirmed: true },
  })
  expect(await repeat.json()).toMatchObject({ account: { email, role: 'MENTOR' }, changed: false })
})
