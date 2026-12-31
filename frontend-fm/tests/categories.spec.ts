import { test, expect } from '@playwright/test'

test('manages personal categories and makes them available to activities', async ({ page }) => {
  const email = `categories-${crypto.randomUUID()}@example.com`
  const csrf = await (await page.request.get('/api/auth/csrf')).json()
  expect((await page.request.post('/api/auth/register', {
    headers: { [csrf.headerName]: csrf.token }, data: { email, password: 'long-password-123' },
  })).status()).toBe(201)

  await page.goto('/')
  await page.getByLabel('E-pošta').fill(email)
  await page.getByLabel('Geslo', { exact: true }).fill('long-password-123')
  await page.getByRole('button', { name: 'Prijava' }).click()
  await page.getByRole('button', { name: 'Cilji', exact: true }).click()

  await page.getByLabel('Ime kategorije').fill('Plezanje')
  await page.getByLabel('Dnevni cilj (minute)').fill('75')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  await expect(page.getByText('75 min dnevno')).toBeVisible()
  await expect(page.getByText('0 / 75 min')).toBeVisible()

  await page.getByRole('button', { name: 'Uredi Plezanje' }).click()
  await page.getByLabel('Ime kategorije').fill('Plezanje v dvorani')
  await page.getByLabel('Dnevni cilj (minute)').fill('90')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  await expect(page.getByText('90 min dnevno')).toBeVisible()

  await page.getByRole('button', { name: 'Koledar' }).click()
  await page.getByRole('button', { name: /Dodaj aktivnost/ }).click()
  await page.getByLabel('Kategorija').selectOption({ label: 'Plezanje v dvorani' })
  await expect(page.getByLabel('Kategorija')).not.toHaveValue('')

  await page.getByRole('button', { name: 'Cilji', exact: true }).click()
  page.on('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Odstrani Plezanje v dvorani' }).click()
  await expect(page.getByRole('button', { name: 'Odstrani Plezanje v dvorani' })).toHaveCount(0)

  await expect(page.getByText("Namerna napaka")).toBeVisible()
})
