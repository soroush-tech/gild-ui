import { expect, test, type Page } from '@playwright/test'

// `/motion` is a server component page that animates with `keyframes`, `animation()` and `transition()`
// of `@gild-ui/react/motion`, and renders a client component that uses `useInView` of the same entry.
// The animation is CSS of the first HTML; the hook runs once the page is hydrated.
const animationOf = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((element) => {
    const style = getComputedStyle(element)
    const rules = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules])
    return {
      name: style.animationName,
      duration: style.animationDuration,
      fill: style.animationFillMode,
      transition: style.transitionProperty,
      hasKeyframes: rules.some(
        (rule) => rule instanceof CSSKeyframesRule && rule.name === style.animationName
      ),
    }
  })

const expectAnimated = async (page: Page) => {
  const { name, ...rest } = await animationOf(page, 'rising')
  expect(name).not.toBe('none')
  expect(rest).toEqual({
    duration: '0.3s',
    fill: 'both',
    transition: 'transform',
    hasKeyframes: true,
  })
}

test('a server component animates with keyframes and animation(), in the first HTML', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/motion')
  await expectAnimated(page)
  await expect(page.getByTestId('in-view')).toHaveText('Not in view')
  await context.close()
})

test('a client component uses a hook of the motion entry, with no console error', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' || /hydrat/i.test(message.text())) problems.push(message.text())
  })
  page.on('pageerror', (error) => problems.push(error.message))
  await page.goto('/motion')
  await expect(page.getByTestId('in-view')).toHaveText('In view')
  await expectAnimated(page)
  expect(problems).toEqual([])
})
