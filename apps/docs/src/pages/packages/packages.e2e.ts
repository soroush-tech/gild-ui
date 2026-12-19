import { test, expect } from '@playwright/test'

test.describe('packages', () => {
  test('the rail has Packages, and its page lists every package with its links', async ({
    page,
  }) => {
    await page.goto('/react/')
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Packages' })
      .click()
    await expect(page).toHaveURL(/\/packages\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Packages' })).toBeVisible()
    for (const name of [
      'Gild UI for React',
      'Markdown',
      'Gild UI for Vue',
      'Markdown for Vue',
      'Gild UI for React Native',
      'Markdown for React Native',
      'Gild UI for React Hybrid',
      'Command line',
      'MCP server',
    ]) {
      await expect(
        page.locator('main').getByRole('heading', { level: 2, name, exact: true })
      ).toBeVisible()
    }
    await expect(page.locator('main').getByRole('link', { name: 'npm' }).first()).toHaveAttribute(
      'href',
      /npmjs\.com\/package\/@gild-ui\/react/
    )
  })

  test('the sidebar lists the packages, each opening its docs', async ({ page }) => {
    await page.goto('/packages/')
    const nav = page.getByRole('navigation', { name: 'Gild UI documentation' })
    await expect(nav.getByRole('link', { name: 'All packages' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    await expect(nav.getByRole('link', { name: /^Markdown\s*v\d/ })).toHaveAttribute(
      'href',
      '/react/markdown/'
    )
    await expect(nav.getByRole('link', { name: /Command line/ })).toHaveAttribute('href', '/cli/')
    await expect(nav.getByRole('link', { name: /^MCP server\s*v\d/ })).toHaveAttribute(
      'href',
      '/mcp/'
    )
    await expect(nav.getByRole('link', { name: /^Gild UI for Vue\s*v\d/ })).toHaveAttribute(
      'href',
      '/vue/'
    )
    await expect(
      nav.getByRole('link', { name: /^Markdown for React Native\s*v\d/ })
    ).toHaveAttribute('href', '/react-native/markdown/')
    await expect(
      nav.getByRole('link', { name: /^Gild UI for React Hybrid\s*v\d/ })
    ).toHaveAttribute('href', '/react-hybrid/')
  })

  test("a component's head links its source on GitHub", async ({ page }) => {
    await page.goto('/react/Button/')
    await expect(page.locator('main header').getByRole('link', { name: 'Source' })).toHaveAttribute(
      'href',
      'https://github.com/soroush-tech/gild-ui/tree/main/packages/react/src/Button'
    )
  })
})
