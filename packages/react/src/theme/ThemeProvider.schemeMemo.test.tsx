import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { styled } from '@gild-ui/react-core/style/styled'
import { css, whenScheme } from '@gild-ui/react-core/styleEngine'
import { ThemeProvider } from './ThemeProvider'

// A file of its own: a provider with `themes` registers its set for the program, and the styles here are
// made before it first. `styleCache` remembers a style by its contents (`hasStyleMemo`), so a
// `whenScheme()` style made again after the set has the class it was given before, whose rules do not
// read the attribute of the set, unless the set empties the memo (UmberStyle #338, 0.24.1). The memo
// keeps a style the second time its class is made: each is made twice before the set.

const Box = styled('div', { shouldForwardProp: (prop) => prop !== 'tone' })(
  ({ tone }: { tone: string }) => ({ [whenScheme('dark')]: { outlineColor: tone } })
)
const style = { [whenScheme('dark')]: { outlineColor: 'blue' } }

/** The text of each rule of the class `name`, with the at-rules around it. */
const rulesOf = (name: string) =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .filter((text) => new RegExp(`\\.${name}\\b`).test(text))
    .join('\n')

const classOf = (node: ReactNode) => {
  const { getByTestId, unmount } = render(node)
  const { className } = getByTestId('box')
  unmount()
  return className
}

const readsTheSet = '@scope ([data-theme="dark"])'

describe('a whenScheme() style made before the theme set, and again after it', () => {
  it('has a class of its own after it, whose rules read the attribute of the set', () => {
    const boxBefore = classOf(<Box data-testid="box" tone="red" />)
    expect(classOf(<Box data-testid="box" tone="red" />)).toBe(boxBefore)
    const cssBefore = String(css(style))
    expect(String(css(style))).toBe(cssBefore)
    expect(rulesOf(boxBefore)).not.toContain(readsTheSet)
    expect(rulesOf(cssBefore)).not.toContain(readsTheSet)

    const boxAfter = classOf(
      <ThemeProvider themes={{ light: lightTheme, dark: darkTheme }} defaultTheme="light">
        <Box data-testid="box" tone="red" />
      </ThemeProvider>
    )
    const cssAfter = String(css(style))

    expect(boxAfter).not.toBe(boxBefore)
    expect(rulesOf(boxAfter)).toContain(readsTheSet)
    expect(cssAfter).not.toBe(cssBefore)
    expect(rulesOf(cssAfter)).toContain(readsTheSet)
  })
})
