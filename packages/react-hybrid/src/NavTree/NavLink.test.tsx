import { darkTheme } from '@gild-ui/core/theme'
import { drawing } from '../../test/drawing'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { NavLink, NavTree } from '.'

const { wide, bold, small } = StyleSheet.create({
  wide: { paddingTop: 20 },
  bold: { opacity: 0.5 },
  small: { opacity: 0.25 },
})

/** The rules the web's engine wrote, as text: a state's look is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** A colour as its red, green, blue and alpha: from `rgba()` (a phone) or `color(srgb ...)` (the web's computed style). */
const channels = (value: unknown) => {
  const text = String(value)
  const numbers = (text.match(/-?\d*\.?\d+/g) ?? []).map(Number)
  if (text.startsWith('color(srgb')) {
    const [r, g, b, a] = numbers
    return [r, g, b].map((channel) => Math.round(channel * 255)).concat(a)
  }
  return numbers
}

/** The channels of a hex colour of the palette at an alpha. */
const tint = (hex: string, alpha: number) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)).concat(alpha)

const length = (value: string | number) => Number.parseFloat(String(value))

beforeEach(() => {
  platform.opened()
})

describe('NavLink', () => {
  it('is an anchor on the web, and a pressable that is a link on a phone', () => {
    renderThemed(
      <NavLink data-testid="link" href="/docs/">
        Docs
      </NavLink>
    )
    expect(platform.hostName('link')).toBe(platform.select({ web: 'a', native: 'Pressable' }))
    expect(platform.hostProps('link')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { href: '/docs/' },
        native: { role: 'link' },
      })
    )
    expect(platform.textOf('link')).toBe('Docs')
  })

  it('is a rounded row, with no fill unless it is the current page', () => {
    renderThemed(
      <NavLink data-testid="link" href="/docs/">
        Docs
      </NavLink>
    )
    expect(platform.painted('link')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: length(darkTheme.space[1]),
      paddingLeft: length(darkTheme.space[2]),
      borderRadius: 24,
    })
    expect(platform.hostProps('link')).not.toHaveProperty(
      platform.select({ web: 'aria-current', native: 'aria-selected' })
    )
  })

  it('marks and fills the current page in its tree colour', () => {
    renderThemed(
      <NavTree color="secondary">
        <NavLink data-testid="link" href="/docs/" isCurrent>
          Docs
        </NavLink>
      </NavTree>
    )
    expect(platform.hostProps('link')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-current': 'page' },
        native: { 'aria-selected': true },
      })
    )
    expect(channels(platform.painted('link').backgroundColor)).toEqual(
      tint(darkTheme.palette.secondary.main, 0.28)
    )
  })

  it('takes its own colour over its tree colour', () => {
    renderThemed(
      <NavTree color="secondary">
        <NavLink data-testid="link" href="/docs/" isCurrent color="error">
          Docs
        </NavLink>
      </NavTree>
    )
    expect(channels(platform.painted('link').backgroundColor)).toEqual(
      tint(darkTheme.palette.error.main, 0.28)
    )
  })

  it('washes the row on hover on the web, and while a finger holds it on a phone', () => {
    renderThemed(
      <NavLink data-testid="link" href="/docs/">
        Docs
      </NavLink>
    )
    expect(
      platform.select<() => unknown>({
        web: () => /:hover\s*\{\s*background-color:/.test(webRules()),
        native: () => {
          platform.pressIn('link')
          return channels(platform.painted('link').backgroundColor)
        },
      })()
    ).toEqual(
      platform.select<unknown>({ web: true, native: tint(darkTheme.palette.primary.main, 0.1) })
    )
  })

  it('draws the keyboard focus ring inside its edge', () => {
    renderThemed(
      <NavLink data-testid="link" href="/docs/">
        Docs
      </NavLink>
    )
    platform.focus('link')
    expect(
      platform.select<unknown>({
        web: /:focus-visible\s*\{\s*outline-width:\s*2px/.test(webRules()),
        native: platform.painted('link'),
      })
    ).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({ outlineWidth: 2, outlineOffset: -2 }),
      })
    )
  })

  it('calls `onClick` on a press, then follows its address unless `onClick` prevented it', () => {
    const onClick = vi.fn()
    const { rerender } = renderThemed(
      <NavLink data-testid="link" href="/docs/" onClick={onClick}>
        Docs
      </NavLink>
    )
    platform.press('link')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.opened()).toEqual(['/docs/'])
    rerender(
      <NavLink data-testid="link" href="/docs/" onClick={(event) => event.preventDefault()}>
        Docs
      </NavLink>
    )
    platform.press('link')
    expect(platform.opened()).toEqual([])
  })

  it('shows its note in the secondary text colour, small', () => {
    renderThemed(
      <NavLink href="/docs/" note="v1.2" slotProps={{ note: { 'data-testid': 'note' } }}>
        Docs
      </NavLink>
    )
    expect(platform.textOf('note')).toBe('v1.2')
    expect(platform.painted('note')).toMatchObject({
      color: darkTheme.text.secondary.toLowerCase(),
      fontSize: length(darkTheme.fontSizes[0]),
    })
  })

  it('opens an external page in a tab of its own on the web, with an arrow after it', () => {
    renderThemed(
      <NavLink data-testid="link" href="https://example.com" isExternal>
        Source
      </NavLink>
    )
    expect(platform.hostProps('link')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { target: '_blank', rel: 'noopener noreferrer' },
        native: {},
      })
    )
    const [arrow] = drawing('link')
    expect(arrow.name).toBe('svg')
    // A phone's drawing inherits no colour: it is given the link's text colour.
    expect(arrow.props.color).toBe(
      platform.select({ web: undefined, native: darkTheme.text.initial })
    )
  })

  it('bolds the name of the current page', () => {
    renderThemed(
      <NavLink href="/docs/" isCurrent slotProps={{ label: { 'data-testid': 'label' } }}>
        Docs
      </NavLink>
    )
    expect(String(platform.painted('label').fontWeight)).toBe('600')
  })

  it('takes `style` and the overrides of its slots', () => {
    renderThemed(
      <NavLink
        data-testid="link"
        href="/docs/"
        note="v1"
        style={wide}
        slotProps={{
          label: { 'data-testid': 'label', style: bold },
          note: { 'data-testid': 'note', style: small },
        }}
      >
        Docs
      </NavLink>
    )
    expect(platform.painted('link').paddingTop).toBe(20)
    expect(platform.painted('label').opacity).toBe(0.5)
    expect(platform.painted('note').opacity).toBe(0.25)
  })

  it('takes the looks `theme.components.NavLink` gives its slots', () => {
    const theme = {
      ...darkTheme,
      components: {
        NavLink: { styleOverrides: { root: { opacity: 0.5 }, label: { opacity: 0.75 } } },
      },
    }
    renderThemed(
      <NavLink data-testid="link" href="/docs/" slotProps={{ label: { 'data-testid': 'label' } }}>
        Docs
      </NavLink>,
      theme
    )
    expect(platform.painted('link').opacity).toBe(0.5)
    expect(platform.painted('label').opacity).toBe(0.75)
  })
})
