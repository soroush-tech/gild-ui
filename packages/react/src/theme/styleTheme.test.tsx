import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { createTheme, defineThemes, type Theme as CoreTheme } from '@gild-ui/core/theme'
import { Global, keyframes, StyleSheet, useStyle } from '@gild-ui/react-core/styleEngine'
import { styled } from '@gild-ui/react-core/style/styled'
import { Paper } from '../Paper'
import { ThemeProvider } from './ThemeProvider'
import { darkTheme, type StyleTheme } from '@gild-ui/shared/theme/themes'

// What a style function of `Global`, `StyleSheet.create` and `keyframes` is given at run time, the
// truth `StyleTheme` types (issue #196): each token is the CSS variable that holds it, and each part
// the theme's `$modes` marks `asIs` is its real value. `defineThemes` is what an app that registers
// its themes passes to the provider; registering changes the types alone.
const created = createTheme(darkTheme, { background: { primary: '#123456' } })
const themes: ReadonlyArray<[string, CoreTheme]> = [
  ['darkTheme', darkTheme],
  ['a theme of createTheme', created],
  ['a theme of defineThemes', defineThemes({ created }).created],
]

/** Checks `given`, the theme a style function was handed, against `theme`, the one in play. */
const expectStyleTheme = (given: StyleTheme | undefined, theme: CoreTheme) => {
  expect(given?.sizes).toEqual(theme.sizes)
  expect(given?.typography).toEqual(theme.typography)
  expect(given?.layout).toEqual(theme.layout)
  expect(given?.transitions.duration.short).toBe(theme.transitions.duration.short)
  expect(given?.defaults).toEqual(theme.defaults)
  expect(given?.breakpoints.md).toBe(theme.breakpoints.md)
  expect(given?.space[2]).toBe('var(--gild-space-2)')
  expect(given?.fonts.body).toBe('var(--gild-fonts-body)')
}

describe('the theme of a style function', () => {
  it.each(themes)('of Global and StyleSheet.create, with %s, is StyleTheme', (_, theme) => {
    let globalTheme: StyleTheme | undefined
    let sheetTheme: StyleTheme | undefined
    const sheet = StyleSheet.create((given) => {
      sheetTheme = given
      return { box: { opacity: 0.5 } }
    })
    function Probe() {
      const styles = useStyle(sheet)
      return <Paper style={styles.box}>x</Paper>
    }
    render(
      <ThemeProvider theme={theme}>
        <Global
          styles={(given) => {
            globalTheme = given
            return {}
          }}
        />
        <Probe />
      </ThemeProvider>
    )
    expectStyleTheme(globalTheme, theme)
    expectStyleTheme(sheetTheme, theme)
  })

  it('of keyframes, once its rule is written, is StyleTheme of the configured theme', () => {
    let stepsTheme: StyleTheme | undefined
    const name = keyframes(
      (given) => {
        // The first call names the steps, with a stand-in for the theme (a function).
        if (typeof given === 'object') stepsTheme = given
        return { from: { opacity: 0 }, to: { opacity: 1 } }
      },
      { label: 'styleTheme' }
    )
    const Box = styled('div')({ animationName: name, animationDuration: '1s' })
    render(
      <ThemeProvider theme={darkTheme}>
        <Box />
      </ThemeProvider>
    )
    expectStyleTheme(stepsTheme, darkTheme)
  })
})
