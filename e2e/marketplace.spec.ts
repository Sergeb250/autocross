import { test, expect, type Page } from '@playwright/test'

async function acceptTerms(page: Page) {
  await page.goto('/login')
  const gate = page.getByRole('dialog')
  await gate.getByRole('button', { name: 'Continue' }).click()
  await expect(gate.getByText('Before you start')).toBeVisible()
  await gate.getByRole('button', { name: 'Continue' }).click()
  await gate.locator('input[type=tel]').fill('788123456')
  await gate.getByRole('button', { name: 'Send code' }).click()
  await gate.locator('[data-input-otp]').fill('246810')
  await gate.getByRole('button', { name: 'Agree and continue' }).click()
  await expect(gate).toBeHidden()
}

async function viewAs(page: Page, role: string) {
  await page.getByRole('combobox', { name: 'View as' }).selectOption(role)
}

test('return a car for a plate mismatch and check the reason in dealer inventory', async ({
  page,
}) => {
  await acceptTerms(page)
  await viewAs(page, 'moderator')
  await page.getByPlaceholder('Search records').fill('AX-1008')
  await page.getByRole('button', { name: 'Review listing' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Return for changes' }).click()
  const confirm = page.getByRole('dialog', { name: 'Return for changes' })
  await confirm.getByRole('button', { name: /Plate number in the photos/ }).click()
  await expect(confirm.getByRole('textbox')).toHaveValue(/Plate number in the photos/)
  await confirm.getByRole('button', { name: 'Confirm', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText(/AX-1008/)).toHaveCount(0)
  await page.goto('/login')
  await viewAs(page, 'dealer')
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  await page.goto('/dashboard/inventory')
  await page.getByPlaceholder('Search records').fill('AX-1008')
  await expect(page.getByText(/Plate number in the photos/).filter({ visible: true })).toBeVisible()
  await page.getByRole('link', { name: 'Edit', exact: true }).click()
  await expect(page).toHaveURL(/sell\/car\/[^/]+\/edit/)
  await expect(page.getByRole('combobox', { name: 'Model' })).toContainText('Land Cruiser Prado')
  const trim = page.getByRole('combobox', { name: 'Trim and engine' })
  await expect(trim).toContainText(/cc/)
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBe(0)
  await trim.click()
  await expect(page.getByRole('listbox')).toBeInViewport({ ratio: 0.98 })
})

test('a shop can change stock and see the new quantity after reload', async ({ page }) => {
  await acceptTerms(page)
  await viewAs(page, 'parts_shop')
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  await page.goto('/dashboard/inventory')
  const stock = page.getByRole('button', { name: /Stock quantity/ }).first()
  await stock.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('spinbutton').fill('137')
  await dialog.getByRole('button', { name: /Stock quantity/ }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.getByRole('button', { name: /Stock quantity .*137/ }).first()).toBeVisible()
})

test('owner can open staff access and see the reason field for a role change', async ({ page }) => {
  await acceptTerms(page)
  await viewAs(page, 'owner')
  await expect(page.getByRole('heading', { name: 'Staff access' })).toBeVisible()
  await expect(
    page
      .getByText(/Patrick Nshimiyimana/)
      .filter({ visible: true })
      .first(),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Grant admin access' }).first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('textbox', { name: /Reason/i })).toHaveAttribute('required', '')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('buyer can enable selling without switching identity', async ({ page }) => {
  await acceptTerms(page)
  await viewAs(page, 'buyer')
  await expect(page).toHaveURL(/\/account$/)
  await page.goto('/sell')
  await page.getByRole('button', { name: 'Enable selling' }).click()
  await expect(page.locator('a[href="/sell/car"]').first()).toBeVisible()
  const session = await page.evaluate(
    () => JSON.parse(localStorage.getItem('autocross-demo')!).state.session,
  )
  expect(session).toMatchObject({ userId: 'usr-aline-uwase', role: 'individual_seller' })
})

test('the parts filters carry the home search into the catalogue', async ({ page }) => {
  await acceptTerms(page)
  await page.goto('/')
  await page.getByRole('radio', { name: 'Spare parts' }).click()
  await page.getByPlaceholder('Try brake pads or 04465').fill('brake')
  await page.getByRole('button', { name: 'Open filters' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Sort and filter')).toBeVisible()
  await dialog.getByRole('button', { name: /Show .*parts?/ }).click()
  await expect(page).toHaveURL(/\/parts\?.*q=brake/)
})

test('direct URLs and permission overrides follow the signed-in account', async ({ page }) => {
  await acceptTerms(page)
  await page.goto('/admin/permissions')
  await expect(page).toHaveURL(/\/login\?next=/)
  await viewAs(page, 'owner')
  await expect(page).toHaveURL(/\/admin\/(access|permissions)$/)
  await page.goto('/admin/permissions')
  const audit = page.getByRole('switch', { name: 'Read the audit log' })
  await expect(audit).toBeChecked()
  await audit.click()
  await page.getByRole('button', { name: 'Save permissions' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox', { name: /Reason/ }).fill('Review audit access next week')
  await dialog.getByRole('button', { name: 'Save permissions' }).click()
  await expect(dialog).toBeHidden()
  await expect(audit).not.toBeChecked()
  await page.goto('/admin/security-log')
  await expect(
    page.getByText('Review audit access next week').filter({ visible: true }).first(),
  ).toBeVisible()
  await page.goto('/login')
  await viewAs(page, 'admin')
  await expect(page).toHaveURL(/\/admin$/)
  for (const route of ['audit', 'permissions', 'access', 'sensitive-settings', 'security-log']) {
    await page.goto('/admin/' + route)
    await expect(page).toHaveURL(/\/admin$/)
  }
  await page.goto('/login')
  await viewAs(page, 'moderator')
  await expect(page).toHaveURL(/\/admin\/review$/)
  await page.goto('/admin/users')
  await expect(page).toHaveURL(/\/admin\/review$/)
  await page.goto('/login')
  await viewAs(page, 'buyer')
  await expect(page).toHaveURL(/\/account$/)
  await page.goto('/dashboard/inventory')
  await expect(page).toHaveURL(/\/account$/)
})

test('seller directory filters persist and visitors see a sign-in prompt for private settings', async ({
  page,
}) => {
  await acceptTerms(page)
  await page.goto('/sellers')
  await page.getByRole('searchbox', { name: 'Search by name or district' }).fill('Kacyiru Auto')
  await expect(page.getByRole('heading', { name: 'Kacyiru Auto Studio' })).toBeVisible()
  await page.getByRole('switch', { name: 'Verified only' }).click()
  await page.reload()
  await expect(page.getByRole('switch', { name: 'Verified only' })).toBeChecked()
  await expect(page.getByRole('heading', { name: 'Kacyiru Auto Studio' })).toBeVisible()
  await page.goto('/account/security')
  await expect(page.getByText('Log in to see your security settings')).toBeVisible()
})
