import { renderHook } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import type { SharedStyleValue } from '../engine/styleEngine'
import { ThemeProvider } from '../ThemeProvider'
import { styled } from '../style/styled'
import { BaseView, useLiveNumber, type LiveNumber } from '.'

const Shifted = styled(BaseView)<{ by: LiveNumber }>(({ by }) => ({
  web: { marginTop: `calc(${by} * 1px)` },
}))

/** The classes the web's engine wrote rules for: a change writes the live value, and no class. */
const webClasses = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')
    .match(/\.[\w-]+ \{/g)

function Box({ value }: { value: number }) {
  return <Shifted data-testid="box" by={useLiveNumber(value)} />
}

describe('useLiveNumber', () => {
  it('gives a style a number, a live value on the web and the number on a phone', () => {
    const { result, rerender } = renderHook(({ value }) => useLiveNumber(value), {
      initialProps: { value: 12 },
    })
    const numberOf = () =>
      platform.select({
        web: () => (result.current as SharedStyleValue<number>).get(),
        native: () => result.current,
      })()
    expect(numberOf()).toBe(12)
    rerender({ value: 30 })
    expect(numberOf()).toBe(30)
  })

  it('moves an element on the web with no rule written for the change', () => {
    const { rerender } = renderThemed(<Box value={12} />)
    const before = platform.select({ web: webClasses, native: () => null })()
    const marginTop = () =>
      platform.select({ web: () => platform.painted('box').marginTop, native: () => 0 })()
    expect(marginTop()).toBe(platform.select({ web: 12, native: 0 }))
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Box value={30} />
      </ThemeProvider>
    )
    expect(marginTop()).toBe(platform.select({ web: 30, native: 0 }))
    expect(platform.select({ web: webClasses, native: () => null })()).toEqual(before)
  })
})
