import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { probe } from '../../test/probe'
import { ThemeProvider } from '../ThemeProvider'
import { useDefaultProps } from './useDefaultProps'

const defaults = probe(() => useDefaultProps('View'))
const { Probe } = defaults

describe('useDefaultProps', () => {
  it("is the theme's default props of a component", () => {
    const theme = { ...darkTheme, components: { View: { defaultProps: { p: 2 } } } }
    render(
      <ThemeProvider theme={theme}>
        <Probe />
      </ThemeProvider>
    )
    expect(defaults.last()).toEqual({ p: 2 })
  })

  it('is empty when the theme gives none', () => {
    render(
      <ThemeProvider theme={darkTheme}>
        <Probe />
      </ThemeProvider>
    )
    expect(defaults.last()).toEqual({})
  })
})
