import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { Paper } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

describe('Paper', () => {
  it('is a column of the surface colour, with a padding of 2 and the corners of the theme', () => {
    renderThemed(<Paper data-testid="paper">Content</Paper>)
    expect(platform.hostName('paper')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.painted('paper')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      padding: 16,
      borderRadius: 0,
      backgroundColor: darkTheme.background.paper.toLowerCase(),
    })
    expect(platform.textOf('paper')).toBe('Content')
  })

  // A surface in a theme other than the page's is read in its own: the browser would inherit the page's
  // text; a phone's texts read their theme already.
  it("sets its theme's text on the web", () => {
    renderThemed(<Paper data-testid="paper">Content</Paper>)
    expect(platform.painted('paper').color).toBe(
      platform.select({ web: darkTheme.text.initial.toLowerCase(), native: undefined })
    )
  })

  // jsdom computes no `box-shadow`: the web's shadow is the theme's `shadows[elevation]`, as in `@gild-ui/react`.
  it('casts the shadow of its elevation on a phone: the platform shadow', () => {
    renderThemed(
      <>
        <Paper data-testid="one" />
        <Paper data-testid="three" elevation={3} />
      </>
    )
    expect(platform.painted('three')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: {
          shadowColor: darkTheme.shadow.color.toLowerCase(),
          shadowOffset: { width: 0, height: 1.5 },
          shadowOpacity: darkTheme.shadow.opacity,
          shadowRadius: 3,
          elevation: 3,
        },
      })
    )
    expect(platform.painted('one')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { shadowRadius: 1, elevation: 1 },
      })
    )
  })

  it('casts none at elevation 0', () => {
    renderThemed(<Paper data-testid="flat" elevation={0} />)
    const painted = platform.painted('flat')
    expect(painted).not.toHaveProperty('elevation')
    expect(painted).not.toHaveProperty('shadowRadius')
  })

  it('reads its border, its background and its corners against the theme', () => {
    renderThemed(
      <Paper
        data-testid="paper"
        bg="default"
        borderRadius="md"
        borderColor="dark"
        borderWidth="thin"
        borderStyle="dashed"
      />
    )
    expect(platform.painted('paper')).toMatchObject({
      backgroundColor: darkTheme.background.default.toLowerCase(),
      borderRadius: 8,
      borderColor: String(darkTheme.border.dark).toLowerCase(),
      borderWidth: 1,
      [platform.select({ web: 'borderTopStyle', native: 'borderStyle' })]: 'dashed',
    })
  })

  it('runs its transition: CSS on the web, the motion driver on a phone', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    renderThemed(<Paper data-testid="paper" transition="opacity 0.2s ease" />)
    expect(
      platform.select({
        web: platform.painted('paper').transitionProperty,
        native: platform.painted('paper').transition,
      })
    ).toBe(platform.select({ web: 'opacity', native: 'opacity 0.2s ease' }))
  })

  it('renders the tag `as` names, a view on a phone, and takes the style props and a style', () => {
    renderThemed(<Paper data-testid="paper" as="section" m={1} p={1} style={faint} />)
    expect(platform.hostName('paper')).toBe(platform.select({ web: 'section', native: 'View' }))
    expect(platform.painted('paper')).toMatchObject({ margin: 8, padding: 8, opacity: 0.5 })
    expect(platform.hostProps('paper')).not.toHaveProperty('elevation')
  })

  it('takes the defaults and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      defaults: { surfaceBg: 'default' as const, surfaceRadius: 'lg' as const },
      components: { Paper: { styleOverrides: { root: { opacity: 0.4 } } } },
    }
    renderThemed(<Paper data-testid="paper" />, theme)
    expect(platform.painted('paper')).toMatchObject({
      opacity: 0.4,
      backgroundColor: darkTheme.background.default.toLowerCase(),
      borderRadius: 16,
    })
  })
})
