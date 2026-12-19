import { render } from '@testing-library/react'
import { lightTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'

// A file of its own: a binding says each warning once for the program, so an earlier test that had it
// said would hide it here. The setup configures the engine before each test, as an app's setup does;
// the binding reads its options when it first styles.
describe('configure in development', () => {
  it('gives the binding no list of length keys, and nothing about the theme warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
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
