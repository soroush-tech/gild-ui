import { expect, test } from '@playwright/test'

// app/markdown/page.tsx is a server component that renders the `Preview` of
// `@gild-ui/react-markdown`, a client component: the server sends its HTML, with the code
// highlighted, and the browser hydrates it and draws the mermaid diagram.

test.describe('with no JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the preview is in the first HTML, the code highlighted', async ({ page }) => {
    await page.goto('/markdown')
    const markdown = page.getByTestId('markdown')
    await expect(markdown.getByRole('heading', { name: 'Markdown' })).toBeVisible()
    await expect(markdown.getByText('const answer: number = 42')).toBeVisible()
    await expect(markdown.locator('.hljs-keyword', { hasText: 'const' })).toBeVisible()
    // Until the browser draws it, the diagram is its source.
    await expect(markdown.getByText('Server --> Client')).toBeVisible()
  })
})

test.describe('with JavaScript', () => {
  test('hydrates with no error, and the diagram is drawn', async ({ page }) => {
    const problems: string[] = []
    page.on('console', (message) => {
      // The policy of proxy.ts refuses the inline styles of mermaid's SVG: the browser reports them,
      // and the diagram is drawn all the same.
      if (/Content Security Policy/i.test(message.text())) return
      if (message.type() === 'error' || /hydrat/i.test(message.text()))
        problems.push(message.text())
    })
    page.on('pageerror', (error) => problems.push(error.message))
    await page.goto('/markdown')
    const markdown = page.getByTestId('markdown')
    await expect(markdown.locator('svg[id^="mermaid-"]')).toBeVisible({ timeout: 30_000 })
    await expect(markdown.locator('.hljs-keyword', { hasText: 'const' })).toBeVisible()
    expect(problems).toEqual([])
  })
})
