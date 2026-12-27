import { render } from '@testing-library/react'
import { platform } from '#root/test/platform'
import { sheetText } from '#root/test/written'
import * as root from '..'
import { ThemeProvider } from '../ThemeProvider'
import { View } from '../View'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet, apply, at, useStyle } from './styleEngine'

const styles = StyleSheet.create({ card: { opacity: 0.5 } })
const sheet = StyleSheet.create((theme) => ({
  card: { web: { ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) } },
}))

describe('apply and at', () => {
  it('are the engine functions of the engine module, on the root', () => {
    expect(root.apply).toBe(apply)
    expect(root.at).toBe(at)
  })

  it('apply gives the props of an entry: its class on the web, the entry in a style list on a phone', () => {
    platform.select({
      web: () => expect(apply(styles.card).className).toMatch(/^gild-/),
      native: () => expect(apply(styles.card)).toEqual({ style: [styles.card] }),
    })()
  })

  it('puts the entries of a sheet of the theme on a component: a media query of a breakpoint on the web', () => {
    function Card() {
      return <View data-testid="card" {...apply(useStyle(sheet).card)} />
    }
    render(
      <ThemeProvider theme={darkTheme}>
        <Card />
      </ThemeProvider>
    )
    platform.select({
      web: () => {
        const name = String(platform.hostProps('card').class)
        expect(sheetText()).toContain(`@media (width >= 840px) {\n  .${name} { column-gap: 20px; }`)
      },
      native: () => expect(platform.painted('card')).not.toHaveProperty('columnGap'),
    })()
  })
})
