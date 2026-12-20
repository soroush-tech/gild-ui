import { render } from '@testing-library/react'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'
import { configure } from '.'

// A file of its own: the binding says each warning once for the program, so an earlier test that
// had it said would hide it here.
describe('configure in development', () => {
  it('gives the binding no list of length keys, and nothing about the theme warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    configure({ serverTheme: darkTheme })
    render(
      <>
        <Typography>dark</Typography>
        <ThemeProvider theme={lightTheme}>
          <Typography variant="overline">light</Typography>
        </ThemeProvider>
      </>
    )
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})
