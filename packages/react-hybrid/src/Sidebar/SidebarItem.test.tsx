import { darkTheme } from '@gild-ui/core/theme'
import { drawing } from '../../test/drawing'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Sidebar, SidebarItem } from '.'

const { main } = darkTheme.palette.primary

/** The rules the web's engine wrote, as text: a state's look is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** A colour as its red, green, blue and alpha: from `rgba()` (a phone) or `color(srgb ...)` (the web's computed style). */
const channels = (value: unknown) => {
  const text = String(value)
  const numbers = (text.match(/-?\d*\.?\d+/g) ?? []).map(Number)
  if (!text.startsWith('color(srgb')) return numbers
  const [r, g, b, a] = numbers
  return [r, g, b].map((channel) => Math.round(channel * 255)).concat(a)
}

/** The channels of a hex colour at an alpha. */
const tint = (hex: string, alpha: number) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)).concat(alpha)

/** The colour the icon of the item of this test id is drawn in, on a phone (the web's inherits the row's). */
const iconColor = (testId: string) => drawing(testId)[0]?.props.color

/** The fill while a press holds the item: its `:active` rule on the web, its style on a phone. */
const pressedFill = (testId: string, alpha: number) =>
  platform.select<() => unknown>({
    web: () =>
      new RegExp(String.raw`:active\s*\{\s*background-color:[^}]*${alpha * 100}%`).test(webRules()),
    native: () => {
      platform.pressIn(testId)
      return channels(platform.painted(testId).backgroundColor)
    },
  })()

beforeEach(() => {
  platform.opened()
})

describe('SidebarItem', () => {
  it('keeps its `size` its own: no width or height of the style props', () => {
    renderThemed(<SidebarItem icon="home" label="Home" data-testid="home" size="lg" />)
    // The style props' `size` would read it as a width and a height of `theme.sizes`.
    const { width, height } = platform.painted('home')
    expect([width, height].filter((length) => typeof length === 'object')).toEqual([])
  })

  it('is a toggle named by its label, its icon pinned to the start, alone while closed', () => {
    renderThemed(<SidebarItem icon="home" label="Home" data-testid="home" />)
    expect(platform.hostName('home')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
    expect(platform.hostProps('home')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { role: 'button', 'aria-label': 'Home', 'aria-pressed': 'false' },
        native: { role: 'togglebutton', 'aria-label': 'Home', 'aria-checked': false },
      })
    )
    expect(platform.hostProps('home')).not.toHaveProperty('aria-expanded')
    expect(platform.painted('home')).toMatchObject({
      flexDirection: 'row',
      justifyContent: 'flex-start',
      borderColor: platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' }),
    })
    expect(platform.textOf('home')).toBe('')
    expect(iconColor('home')).toBe(
      platform.select({ web: undefined, native: darkTheme.text.primary })
    )
  })

  it('shows its label, or its content, away from the anchored edge in an open rail', () => {
    renderThemed(
      <Sidebar aria-label="Rail" isOpen anchor="right" variant="outlined">
        <SidebarItem icon="home" label="Home" data-testid="home" />
        <SidebarItem icon="folder" label="Files" data-testid="files">
          <SidebarItem icon="add" label="Badge" data-testid="badge" />
        </SidebarItem>
        <SidebarItem icon="search" label="Search" data-testid="search">
          {7}
        </SidebarItem>
      </Sidebar>
    )
    expect(platform.textOf('home')).toBe('Home')
    expect(platform.painted('home').justifyContent).toBe('flex-end')
    expect(platform.painted('home').borderColor).toBe(
      platform.select({
        web: 'rgba(255, 255, 255, 0.1)',
        native: String(darkTheme.border.light).toLowerCase(),
      })
    )
    expect(platform.textOf('search')).toBe('7')
    expect(platform.textOf('badge')).toBe('Badge')
  })

  it('fills a selected item in its colour, with its icon and label in it', () => {
    renderThemed(
      <Sidebar aria-label="Rail" isOpen>
        <SidebarItem icon="home" label="Home" data-testid="home" isSelected variant="outlined" />
      </Sidebar>
    )
    expect(channels(platform.painted('home').backgroundColor)).toEqual(tint(main, 0.16))
    expect(platform.painted('home').borderColor).toBe(main.toLowerCase())
    expect(platform.painted('home').color).toBe(
      platform.select({ web: main.toLowerCase(), native: undefined })
    )
    expect(iconColor('home')).toBe(platform.select({ web: undefined, native: main }))
    expect(platform.hostProps('home')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-pressed': 'true' },
        native: { 'aria-checked': true },
      })
    )
    expect(pressedFill('home', 0.24)).toEqual(
      platform.select<unknown>({ web: true, native: tint(main, 0.24) })
    )
  })

  it('tints an unselected item while pressed and washes it on hover, but not a plain one', () => {
    const { unmount } = renderThemed(<SidebarItem icon="home" label="Home" data-testid="home" />)
    expect(pressedFill('home', 0.125)).toEqual(
      platform.select<unknown>({ web: true, native: tint(main, 0.125) })
    )
    expect(/:hover\s*\{\s*background-color:/.test(webRules())).toBe(
      platform.select({ web: true, native: false })
    )
    unmount()
    renderThemed(<SidebarItem icon="home" label="Home" data-testid="plain" variant="plain" />)
    platform.pressIn('plain')
    expect(channels(platform.painted('plain').backgroundColor).at(-1) ?? 0).toBe(0)
  })

  it('fades a disabled item, which takes no press', () => {
    const onSelect = vi.fn()
    renderThemed(
      <SidebarItem icon="home" label="Home" data-testid="home" disabled onSelect={onSelect} />
    )
    expect(platform.painted('home').opacity).toBe(0.5)
    platform.select({ web: () => platform.press('home'), native: () => {} })()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('calls onClick, then onSelect, and follows its href unless the app navigates', () => {
    const calls: string[] = []
    const { unmount } = renderThemed(
      <SidebarItem
        icon="home"
        label="Home"
        data-testid="home"
        href="/home"
        aria-pressed={undefined}
        aria-current="page"
        onClick={() => calls.push('click')}
        onSelect={() => calls.push('select')}
      />
    )
    expect(platform.hostName('home')).toBe(platform.select({ web: 'a', native: 'Pressable' }))
    expect(platform.hostProps('home')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { href: '/home', 'aria-current': 'page' },
        native: { role: 'link', 'aria-selected': true },
      })
    )
    platform.press('home')
    expect(calls).toEqual(['click', 'select'])
    expect(platform.opened()).toEqual(['/home'])
    unmount()
    renderThemed(
      <SidebarItem
        icon="home"
        label="Home"
        data-testid="home"
        href="/home"
        onClick={(event) => event.preventDefault()}
      />
    )
    platform.press('home')
    expect(platform.opened()).toEqual([])
  })

  it('stacks its label under its icon, on a pill that holds the selection', () => {
    renderThemed(
      <Sidebar aria-label="Rail" layout="stacked">
        <SidebarItem
          icon="home"
          label="Home"
          data-testid="home"
          isSelected
          slotProps={{ pill: { 'data-testid': 'pill' } }}
        />
        <SidebarItem
          icon="search"
          label="Search"
          data-testid="search"
          variant="plain"
          isSelected
          slotProps={{ pill: { 'data-testid': 'plain-pill' } }}
        />
      </Sidebar>
    )
    expect(platform.textOf('home')).toBe('Home')
    expect(platform.painted('home')).toMatchObject({ justifyContent: 'center', paddingLeft: 0 })
    expect(platform.painted('pill')).toMatchObject({ width: 56, height: 32 })
    expect(channels(platform.painted('pill').backgroundColor)).toEqual(tint(main, 0.24))
    expect(channels(platform.painted('plain-pill').backgroundColor)).toEqual(
      platform.select({ web: [0, 0, 0, 0], native: [] })
    )
    // A stacked item's wash is on its pill, on the web alone.
    expect(/:hover \[data-sidebar-pill\]\s*\{\s*background-color:/.test(webRules())).toBe(
      platform.select({ web: true, native: false })
    )
    // No press tint: the row stays clear while a finger holds it.
    platform.pressIn('home')
    expect(channels(platform.painted('home').backgroundColor).at(-1) ?? 0).toBe(0)
  })

  it('reads its size from the theme, for the row on the web and the label on a phone', () => {
    renderThemed(
      <Sidebar aria-label="Rail" isOpen>
        <SidebarItem icon="home" label="Home" data-testid="home" size="lg" />
      </Sidebar>
    )
    const size = darkTheme.sizes.lg
    expect(platform.painted('home').paddingTop).toBe(
      Number.parseFloat(String(darkTheme.space[size.paddingTop]))
    )
    expect(platform.painted('home').fontSize).toBe(
      platform.select({
        web: Number.parseFloat(String(darkTheme.fontSizes[size.fontSize])),
        native: undefined,
      })
    )
  })

  it('is a folded disclosure of the panel while it is not selected', () => {
    renderThemed(
      <Sidebar
        aria-label="Editor"
        hasPanel
        isOpen
        slotProps={{ panel: { 'data-testid': 'panel' } }}
      >
        <SidebarItem icon="folder" label="Files" data-testid="files">
          Content
        </SidebarItem>
      </Sidebar>
    )
    expect(String(platform.hostProps('files')['aria-expanded'])).toBe('false')
    expect(platform.hostProps('files')).not.toHaveProperty('aria-controls')
    // Its content is the panel's: the row shows its label.
    expect(platform.textOf('files')).toBe('Files')
    expect(platform.textOf('panel')).toBe('')
  })

  it('takes `style`, the overrides of its slots and the looks of the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 } })
    const theme = {
      ...darkTheme,
      components: {
        Pressable: { styleOverrides: { root: { minHeight: 3 } } },
        SidebarItem: { styleOverrides: { root: { paddingBottom: 5 } } },
      },
    }
    renderThemed(
      <SidebarItem
        icon="home"
        label="Home"
        data-testid="home"
        m={1}
        style={sheet.own}
        slotProps={{ root: { 'aria-label': 'Start' } }}
      />,
      theme
    )
    expect(platform.painted('home')).toMatchObject({
      opacity: 0.25,
      minHeight: 3,
      paddingBottom: 5,
      margin: Number.parseFloat(String(darkTheme.space[1])),
    })
    expect(platform.hostProps('home')['aria-label']).toBe('Start')
  })
})
