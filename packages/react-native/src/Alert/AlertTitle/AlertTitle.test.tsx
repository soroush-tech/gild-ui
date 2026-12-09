import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { ThemeProvider } from '../../ThemeProvider'
import { painted } from '../../../vitest.react-native'
import { Alert, AlertTitle } from '..'

vi.mock('../../platform/svg', () => import('../../testing/svg'))

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('AlertTitle', () => {
  it('is a heavier text in the text of the alert it sits in', () => {
    renderThemed(
      <Alert variant="contained" severity="success">
        <AlertTitle data-testid="title">Saved</AlertTitle>
        Live.
      </Alert>
    )
    expect(document.querySelector('[data-host="Text"][data-testid="title"]')).not.toBeNull()
    expect(painted('title')).toMatchObject({
      marginBottom: points(darkTheme.space[0.25]),
      fontWeight: darkTheme.fontWeights.semiBold,
      color: darkTheme.palette.success.contrastText,
      fontSize: 14,
      lineHeight: 21,
    })
  })

  it('takes the text of the theme outside an alert, and its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <AlertTitle data-testid="title" style={sheet.own}>
        Alone
      </AlertTitle>
    )
    expect(painted('title')).toMatchObject({ color: darkTheme.text.initial, opacity: 0.5 })
    expect(painted('title')).not.toHaveProperty('fontSize')
  })
})
