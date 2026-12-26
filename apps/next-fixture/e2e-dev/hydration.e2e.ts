import { expect, test } from '@playwright/test'

// Every page hydrates with no mismatch under `next dev`. The policy of proxy.ts refuses the styles of
// Next.js's development overlay (they carry no nonce) and the `eval()` React's development build asks
// for: both are the development server's own, and left out.
const pages = ['/', '/other', '/rtl', '/rtl?dir=rtl', '/motion', '/markdown']

for (const path of pages) {
  test(`${path} hydrates with no mismatch`, async ({ page }) => {
    const problems: string[] = []
    page.on('console', (message) => {
      if (/hydrat|didn't match/i.test(message.text())) problems.push(message.text().slice(0, 300))
    })
    page.on('pageerror', (error) => problems.push(error.message))
    await page.goto(path, { waitUntil: 'networkidle', timeout: 180_000 })
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', { timeout: 30_000 })
    expect(problems).toEqual([])
  })
}
