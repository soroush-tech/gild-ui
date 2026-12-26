import { expect, test, type Page } from '@playwright/test'

// The root layout writes `dir` on `<html>` for each request (`?dir=rtl`), and `rtl()` of `configure` has
// every class hold both directions, so the same CSS serves both: the margin of a component is written
// once, on its left, and a right-to-left page has it on its right.
const margin = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((element) => {
    const { marginLeft, marginRight } = getComputedStyle(element)
    return { marginLeft, marginRight }
  })

test.describe('a page in each direction', () => {
  test('left to right has the margin on the left', async ({ page }) => {
    await page.goto('/rtl')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    expect(await margin(page, 'indented')).toEqual({ marginLeft: '32px', marginRight: '0px' })
  })

  test('right to left has the margin on the right, with the same classes', async ({ page }) => {
    await page.goto('/rtl')
    const classes = await page.getByTestId('indented').getAttribute('class')
    await page.goto('/rtl?dir=rtl')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    expect(await margin(page, 'indented')).toEqual({ marginLeft: '0px', marginRight: '32px' })
    expect(await page.getByTestId('indented').getAttribute('class')).toBe(classes)
  })

  test('an area that keeps its direction is not mirrored', async ({ page }) => {
    await page.goto('/rtl?dir=rtl')
    expect(await margin(page, 'kept')).toEqual({ marginLeft: '32px', marginRight: '0px' })
  })

  test('with no JavaScript the first HTML is mirrored too', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/rtl?dir=rtl')
    expect(await margin(page, 'indented')).toEqual({ marginLeft: '0px', marginRight: '32px' })
    await context.close()
  })

  // The server render of client components is a module graph of its own, with its own copy of the
  // engine: `rtl()` of `configure` reaches it too, so the server's CSS holds the mirrored rules of the
  // classes it gives a client component. A production build never patches a class that differs from
  // the browser's, so the server's class is the one the page keeps.
  test('a client component rendered on the server has its right-to-left rules', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/rtl?dir=rtl')
    const classes = (await page.getByTestId('counter').getAttribute('class'))?.split(' ') ?? []
    const css = (await page.locator('style').allTextContents()).join('\n')
    expect(classes.some((name) => css.includes(`.${name}:where(:dir(rtl))`))).toBe(true)
    await context.close()
  })

  test('hydrates a right-to-left page with no console error or hydration warning', async ({
    page,
  }) => {
    const problems: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error' || /hydrat/i.test(message.text()))
        problems.push(message.text())
    })
    page.on('pageerror', (error) => problems.push(error.message))
    await page.goto('/rtl?dir=rtl')
    await page.waitForLoadState('networkidle')
    await page.getByTestId('counter').click()
    await expect(page.getByTestId('counter')).toHaveText('Clicked 1')
    expect(problems).toEqual([])
    expect(await margin(page, 'indented')).toEqual({ marginLeft: '0px', marginRight: '32px' })
  })
})
