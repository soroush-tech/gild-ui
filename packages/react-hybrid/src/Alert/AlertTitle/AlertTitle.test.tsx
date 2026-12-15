import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { StyleSheet } from '../..'
import { Alert } from '../Alert'
import { AlertTitle } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

describe('AlertTitle', () => {
  it('is a text on a line of its own, semi-bold, in the type of the alert it sits in', () => {
    renderThemed(
      <Alert severity="success" variant="contained">
        <AlertTitle data-testid="title">Saved</AlertTitle>
        Your changes are live.
      </Alert>
    )
    expect(platform.hostName('title')).toBe(platform.select({ web: 'span', native: 'Text' }))
    expect(platform.painted('title')).toMatchObject({
      fontWeight: 600,
      marginBottom: 2,
      // The web's text inherits the alert's colour, size and line height; a phone's takes the alert's scope.
      color: darkTheme.palette.success.contrastText.toLowerCase(),
      ...platform.select({ web: { display: 'block' }, native: { fontSize: 14, lineHeight: 21 } }),
    })
    expect(platform.textOf('title')).toBe('Saved')
  })

  it('takes a style and the looks of the theme, outside an alert in the theme text', () => {
    const theme = {
      ...darkTheme,
      components: { AlertTitle: { styleOverrides: { root: { marginBottom: 8 } } } },
    }
    renderThemed(
      <AlertTitle data-testid="title" style={faint}>
        Alone
      </AlertTitle>,
      theme
    )
    expect(platform.painted('title')).toMatchObject({ opacity: 0.5, marginBottom: 8 })
  })
})
