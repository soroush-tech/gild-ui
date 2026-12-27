import { render } from '@testing-library/react'
import * as engine from '@umber-style/react-native'
import { View } from 'react-native'
import { darkTheme } from '@gild-ui/core/theme'
import { Dimensions, painted } from '../vitest.react-native'
import { apply, at, StyleSheet, ThemeProvider, useStyle } from './index'
import * as root from './index'

const styles = StyleSheet.create({ card: { opacity: 0.5 } })
const sheet = StyleSheet.create((theme) => ({
  card: { padding: 8, ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) },
}))

afterEach(() => {
  vi.mocked(Dimensions.get).mockReturnValue({ width: 400, height: 800, scale: 1, fontScale: 1 })
})

function Card() {
  return <View testID="card" {...apply(useStyle(sheet).card)} />
}

describe('apply and at', () => {
  it('are the engine functions, on the root', () => {
    expect(root.apply).toBe(engine.apply)
    expect(root.at).toBe(engine.at)
  })

  it('apply gives the entries in a style list, for a view of your own', () => {
    expect(apply(styles.card, false, null)).toEqual({ style: [styles.card] })
  })

  it.each([
    [400, { padding: 8 }],
    [1000, { padding: 8, columnGap: 20 }],
  ])(
    'at writes the media query of a breakpoint, which a window %i wide matches or not',
    (width, style) => {
      vi.mocked(Dimensions.get).mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 })
      render(
        <ThemeProvider theme={darkTheme}>
          <Card />
        </ThemeProvider>
      )
      expect(painted('card')).toEqual(style)
    }
  )
})
