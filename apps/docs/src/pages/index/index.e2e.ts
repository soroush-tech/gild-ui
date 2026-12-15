import { test, expect } from '@playwright/test'

test.describe('landing page', () => {
  test('renders the hero and the document title', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Gild UI/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'A design system made of tokens, not guesses' })
    ).toBeVisible()
    await expect(page.getByText('npm i @gild-ui/react @gild-ui/core')).toBeVisible()
  })

  test('opens the docs from its buttons and lists the packages', async ({ page }) => {
    await page.goto('/')
    const main = page.locator('main')
    await expect(main.getByRole('link', { name: 'Get started' })).toHaveAttribute(
      'href',
      '/react/installation/'
    )
    await expect(main.getByRole('link', { name: 'Browse components' })).toHaveAttribute(
      'href',
      '/react/components/'
    )
    for (const name of [
      'Gild UI for React',
      'Markdown',
      'Gild UI for Vue',
      'Markdown for Vue',
      'Gild UI for React Native',
      'Markdown for React Native',
      'Gild UI for React Hybrid',
      'Command line',
    ]) {
      await expect(
        page.getByRole('link', { name: `${name} documentation`, exact: true })
      ).toBeVisible()
    }
    await expect(page.getByRole('heading', { level: 3, name: 'Tokens first' })).toBeVisible()
  })

  test('marks Home as the current part in the rail', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Home' })
    ).toHaveAttribute('aria-current', 'page')
  })

  test('theme toggle switches the color scheme', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByRole('button', { name: 'Toggle color scheme' })
    const ground = await page
      .locator('body')
      .evaluate((body) => getComputedStyle(body).backgroundColor)
    await toggle.click()
    await expect(page.locator('body')).not.toHaveCSS('background-color', ground)
  })
})
