import { screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { hostsOf, painted } from '#react-native-stand-in'
import { platform } from '#root/test/platform'
import { ThemeProvider } from '../ThemeProvider'
import { renderThemed } from '#root/test/render'
import { Direction, StyleSheet } from '..'
import { View } from '../View'
import { Badge, type BadgeProps } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

const named = {
  badge: { 'data-testid': 'mark' },
  label: { 'data-testid': 'label' },
}

const view = (props: Partial<BadgeProps> = {}, child: ReactNode = 'Inbox') => (
  <Badge data-testid="badge" badgeContent={4} slotProps={named} {...props}>
    {child}
  </Badge>
)

const exists = (testId: string) => {
  try {
    platform.hostName(testId)
    return true
  } catch {
    return false
  }
}

/**
 * Where the corner the badge is centred on is: the parent of the badge, which has no test id of its own
 * (the CSS of its element on the web, the style of the one view of no size on a phone).
 */
const anchor = (): Record<string, unknown> =>
  platform.select({
    web: () => {
      const style = getComputedStyle(screen.getByTestId('mark').parentElement as HTMLElement)
      return Object.fromEntries(
        ['top', 'bottom', 'inset-inline-start', 'inset-inline-end', 'width', 'height', 'position']
          .map((name) => [
            name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
            style.getPropertyValue(name),
          ])
          .filter(([, value]) => value !== '' && value !== 'auto')
          .map(([name, value]) => [
            name,
            /^-?\d+(?:\.\d+)?px$/.test(value) ? parseFloat(value) : value,
          ])
      )
    },
    native: () => {
      const [style] = hostsOf('View')
        .map((props) => painted(props))
        .filter((style) => style.width === 0)
        .slice(-1)
      return style
    },
  })()

describe('Badge', () => {
  it('draws its count over its child, hidden from assistive technology', () => {
    renderThemed(view())
    expect(platform.hostName('badge')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.textOf('mark')).toBe('4')
    expect(platform.textOf('badge')).toBe('Inbox4')
    expect(platform.painted('badge')).toMatchObject({
      position: 'relative',
      flexDirection: 'row',
      ...platform.select<Record<string, unknown>>({
        web: { display: 'inline-flex' },
        native: { alignSelf: 'flex-start' },
      }),
    })
    expect(anchor()).toMatchObject({ position: 'absolute', width: 0, height: 0 })
  })

  it('shows a count past max as max+, and text as it is', () => {
    renderThemed(
      <>
        {view({ badgeContent: 120, slotProps: { badge: { 'data-testid': 'over' } } })}
        {view({ badgeContent: 12, max: 9, slotProps: { badge: { 'data-testid': 'max' } } })}
        {view({ badgeContent: 'new', max: 1, slotProps: { badge: { 'data-testid': 'text' } } })}
      </>
    )
    expect(platform.textOf('over')).toBe('99+')
    expect(platform.textOf('max')).toBe('9+')
    expect(platform.textOf('text')).toBe('new')
  })

  it('draws nothing for no count, a count of zero or when hidden; zero when asked', () => {
    const { rerender } = renderThemed(view({ badgeContent: 0 }))
    expect(exists('mark')).toBe(false)
    rerender(<ThemeProvider theme={darkTheme}>{view({ isHidden: true })}</ThemeProvider>)
    expect(platform.textOf('badge')).toBe('Inbox')
    rerender(
      <ThemeProvider theme={darkTheme}>
        {view({ badgeContent: 0, shouldShowZero: true })}
      </ThemeProvider>
    )
    expect(platform.textOf('mark')).toBe('0')
  })

  it('draws a dot with no content', () => {
    renderThemed(view({ variant: 'dot', badgeContent: undefined }))
    expect(platform.textOf('mark')).toBe('')
    expect(platform.painted('mark')).toMatchObject({ width: 8, height: 8, borderRadius: 9999 })
  })

  it('is a pill of the error colour by default, with its contrast text', () => {
    renderThemed(view())
    expect(platform.painted('mark')).toMatchObject({
      backgroundColor: darkTheme.palette.error.main.toLowerCase(),
      minWidth: 20,
      paddingLeft: 8,
      paddingRight: 8,
      ...platform.select<Record<string, unknown>>({
        web: { height: 20 },
        native: { minHeight: 20, position: 'absolute' },
      }),
    })
  })

  // jsdom lays nothing out, so what is checked is the cause of the cropped count a phone drew: the layout
  // engine keeps a child of a point of no size no wider than it, in its flow or absolute in a column.
  // The anchor is a row and a phone's badge is absolute in it, so the badge is as wide as its count.
  it('is as wide as its count on a phone: absolute in a row of the anchor, at least the pill tall', () => {
    renderThemed(view())
    expect(anchor()).toMatchObject({ width: 0, height: 0 })
    platform.select({
      web: () => {},
      native: () => {
        expect(anchor()).toMatchObject({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        })
        expect(platform.painted('mark')).not.toHaveProperty('height')
        expect(platform.painted('mark')).not.toHaveProperty('overflow')
      },
    })()
  })

  it('is centred on the top end by default, and on the other corners', () => {
    const { rerender } = renderThemed(view())
    expect(anchor()).toMatchObject({ top: 0, insetInlineEnd: 0 })
    rerender(
      <ThemeProvider theme={darkTheme}>
        {view({ anchorOrigin: { vertical: 'bottom', horizontal: 'start' } })}
      </ThemeProvider>
    )
    expect(anchor()).toMatchObject({ bottom: 0, insetInlineStart: 0 })
    rerender(<ThemeProvider theme={darkTheme}>{view({ overlap: 'circular' })}</ThemeProvider>)
    expect(anchor()).toMatchObject({ top: '14%', insetInlineEnd: '14%' })
  })

  it('stays on the logical side right to left, which each platform mirrors', () => {
    renderThemed(<Direction dir="rtl">{view()}</Direction>)
    expect(anchor()).toMatchObject({ top: 0, insetInlineEnd: 0 })
  })

  it('is read with the badge, and describes its one child', () => {
    renderThemed(
      view(
        { badgeLabel: '4 unread' },
        <View data-testid="child" aria-describedby="own">
          Inbox
        </View>
      )
    )
    expect(platform.textOf('label')).toBe('4 unread')
    const id = platform.hostProps('label').id
    expect(platform.hostProps('child')['aria-describedby']).toBe(`own ${String(id)}`)
    expect(platform.painted('label')).toMatchObject({
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
    })
  })

  it('is not read when there is no badge, and leaves a child that is not one element as it is', () => {
    renderThemed(
      <>
        {view({ badgeLabel: 'None', badgeContent: 0 })}
        {view({ badgeLabel: 'Text', slotProps: { label: { 'data-testid': 'text' } } }, 'Inbox')}
      </>
    )
    expect(exists('label')).toBe(false)
    expect(platform.textOf('text')).toBe('Text')
  })

  it('takes its defaults from the theme, an own prop winning', () => {
    const theme = {
      ...darkTheme,
      components: { Badge: { defaultProps: { color: 'primary' as const, max: 9 } } },
    }
    renderThemed(
      <>
        {view({ badgeContent: 20 })}
        {view({ color: 'error', slotProps: { badge: { 'data-testid': 'own' } } })}
      </>,
      theme
    )
    expect(platform.textOf('mark')).toBe('9+')
    expect(platform.painted('mark').backgroundColor).toBe(
      darkTheme.palette.primary.main.toLowerCase()
    )
    expect(platform.painted('own').backgroundColor).toBe(darkTheme.palette.error.main.toLowerCase())
  })

  it('styles each slot from styleOverrides, and takes the space props and a style on its root', () => {
    const theme = {
      ...darkTheme,
      components: {
        Badge: { styleOverrides: { root: { opacity: 0.4 }, badge: { opacity: 0.3 } } },
      },
    }
    renderThemed(view({ m: 1, style: faint }), theme)
    expect(platform.painted('badge')).toMatchObject({ margin: 8, opacity: 0.5 })
    expect(platform.painted('mark')).toMatchObject({ opacity: 0.3 })
  })
})
