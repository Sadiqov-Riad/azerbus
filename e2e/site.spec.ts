import AxeBuilder from '@axe-core/playwright'
import { expect, test as base } from '@playwright/test'

/** Any error in the console fails the test: that is how a mismatch with the prerendered HTML shows up. */
const test = base.extend<{ consoleErrors: void }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        // A missing page answers 404 on purpose, and the browser reports that as an error.
        if (message.type() === 'error' && !message.text().includes('status of 404')) errors.push(message.text())
      })
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

test('a ticket can be bought from the home page to the QR code', async ({ page }) => {
  await page.goto('/en')
  // The city is chosen on the map, and the form follows.
  await page.getByRole('radio', { name: 'Sheki' }).check({ force: true })
  await expect(page.getByRole('combobox', { name: 'To' })).toHaveValue('Sheki')
  await page.getByRole('button', { name: /^Buses from/ }).click()

  await page.getByRole('link', { name: /^Select seats/ }).first().click()
  await page.getByRole('button', { name: /^Seat .*, available$/ }).first().click()
  await page.getByRole('button', { name: 'Continue' }).click()

  await page.getByLabel('Full name').fill('Leyla Aliyeva')
  await page.getByLabel('Email').fill('leyla@example.com')
  await page.getByLabel('Phone number').fill('+994501234567')
  await page.getByRole('button', { name: 'Continue' }).click()

  await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('button', { name: 'Try the demo account' }).click()
  await page.getByRole('button', { name: 'Fill test card' }).click()
  await page.getByRole('button', { name: /^Pay/ }).click()

  await expect(page.getByRole('heading', { name: 'Booking confirmed!' })).toBeVisible()
  await expect(page).toHaveURL(/\/en\/booking\/confirmed\/AB-/)

  // The ticket has its own address, so it survives a reload.
  await page.reload()
  await expect(page.getByText('Leyla Aliyeva')).toBeVisible()
})

test('the start page picks the language of the browser, and the choice is remembered', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'ru-RU', baseURL })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page).toHaveURL('/ru')

  await page.goto('/ru/tickets?from=baku&to=ganja')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Azərbaycanca' }).click()
  await expect(page).toHaveURL('/az/tickets?from=baku&to=ganja')
  await page.goto('/')
  await expect(page).toHaveURL('/az')
  await context.close()
})

test('an unknown page answers 404 and offers a way back', async ({ page }) => {
  const response = await page.goto('/en/nothing-here')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('a route page already has its fares', async ({ page }) => {
    await page.goto('/en/routes/baku-ganja')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Baku\s–\sGanja bus/)
    await expect(page.getByRole('row', { name: /Premium/ })).toContainText('₼')
  })
})

test.describe('while a page is loading', () => {
  test.use({ serviceWorkers: 'block' })

  test('its outline is shown, and the page takes over', async ({ page }) => {
    await page.route('**/assets/Services-*.js', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1200))
      await route.continue()
    })
    await page.goto('/en')
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
    await page.evaluate(() => (document.querySelector('a[href="/en/services"]') as HTMLElement).click())
    await expect(page.locator('main').getByRole('status')).toContainText('Loading')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Our services')
    await expect(page.locator('.skeleton')).toHaveCount(0)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('a booking shows an outline before any JavaScript has run', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL })
    const page = await context.newPage()
    await page.route('**/assets/*.js', () => {})
    await page.goto('/en/booking/any', { waitUntil: 'commit' })
    await expect(page.locator('[data-skeleton]')).toBeVisible()
    await page.goto('/en/tickets?from=baku&to=ganja', { waitUntil: 'commit' })
    await expect(page.locator('main .skeleton').first()).toBeVisible()
    await context.close()
  })
})

test('filters can be pressed quickly one after another', async ({ page }) => {
  await page.goto('/en/tickets?from=baku&to=ganja')
  for (const name of ['Standard', 'Comfort', 'Morning']) await page.getByRole('button', { name, exact: true }).click()
  for (const name of ['Standard', 'Comfort', 'Morning']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true')
  }
})

test('the site and a bought ticket open without a connection', async ({ page, context }) => {
  await page.goto('/en/account')
  await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('button', { name: 'Try the demo account' }).click()
  // The files of the first visit are handed to the worker once the page has nothing else to do.
  await expect
    .poll(() => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (name) => (await (await caches.open(name)).keys()).length))).join()), { timeout: 15_000 })
    .toMatch(/^(1[5-9]|[2-9]\d)$/)

  await context.setOffline(true)
  await page.goto('/en/tickets?from=baku&to=ganja')
  await page.getByRole('link', { name: /^Select seats/ }).first().click()
  await page.getByRole('button', { name: /^Seat .*, available$/ }).first().click()
  await page.goto('/en/account')
  await expect(page.getByRole('tab', { name: /Upcoming/ })).toBeVisible()
})

test('the theme follows the system until the visitor chooses one', async ({ page }) => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/en')
  expect(await theme()).toBe('dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(theme).toBe('light')

  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible()
  // The choice wins over the system, also on the next page.
  await page.goto('/ru/faq')
  expect(await theme()).toBe('dark')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`accessibility, ${colorScheme}`, () => {
    // Without motion nothing is checked halfway through fading in.
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } })

    for (const path of ['/en', '/en/tickets?from=baku&to=ganja', '/en/routes/baku-ganja', '/en/services', '/en/about', '/en/faq', '/en/terms', '/en/account', '/en/nothing-here']) {
      test(path, async ({ page }) => {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([])
      })
    }

    test('the steps of a booking', async ({ page }) => {
      const check = async (step: string) => {
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        expect(violations.map(({ id, nodes }) => `${step}: ${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([])
      }
      await page.goto('/en/tickets?from=baku&to=ganja')
      await page.getByRole('link', { name: /^Select seats/ }).first().click()
      await page.getByRole('button', { name: /^Seat .*, available$/ }).first().click()
      await check('seats')
      await page.getByRole('button', { name: 'Continue' }).click()
      await page.getByRole('button', { name: 'Continue' }).click()
      await expect(page.getByText("Enter the passenger's full name.")).toBeVisible()
      await check('passengers with errors')
      await page.getByLabel('Full name').fill('Leyla Aliyeva')
      await page.getByLabel('Email').fill('leyla@example.com')
      await page.getByLabel('Phone number').fill('+994501234567')
      await page.getByRole('button', { name: 'Continue' }).click()
      await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click()
      // The dialog still fades in, so wait until it has arrived.
      await expect(page.getByRole('dialog').locator('..')).toHaveCSS('opacity', '1')
      await check('sign-in dialog')
      await page.getByRole('button', { name: 'Try the demo account' }).click()
      await page.getByRole('button', { name: 'Fill test card' }).click()
      await check('payment')
      await page.getByRole('button', { name: /^Pay/ }).click()
      await expect(page.getByRole('heading', { name: 'Booking confirmed!' })).toBeVisible()
      await check('ticket')
    })
  })
}
