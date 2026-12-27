import { act, render } from '@testing-library/react'
import { alpha } from '@umber-style/react-native'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { drawn, forgetDrawings } from '../testing/svg'
import { call, finger, hostProps, hostsOf, Linking, painted } from '#root/vitest.react-native'
import { Sidebar, SidebarItem } from '.'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const { main } = darkTheme.palette.primary

/** A press as the platform gives it, which the app may prevent. */
const press = () => {
  let prevented = false
  return {
    preventDefault: () => (prevented = true),
    isDefaultPrevented: () => prevented,
  }
}

/** The color the last glyph was drawn in. */
const glyphTone = () => drawn('Svg').at(-1)?.color

describe('SidebarItem', () => {
  afterEach(forgetDrawings)

  it('is a button named by its label, its icon pinned to the start, alone while closed', () => {
    renderThemed(<SidebarItem icon="home" label="Home" data-testid="home" />)
    expect(hostProps('home')).toMatchObject({
      role: 'button',
      'aria-label': 'Home',
      'aria-selected': false,
      disabled: false,
    })
    expect(hostProps('home')).not.toHaveProperty('aria-expanded')
    expect(painted('home')).toMatchObject({
      width: '100%',
      justifyContent: 'flex-start',
      borderColor: 'transparent',
      backgroundColor: 'transparent',
      opacity: 1,
    })
    expect(document.body.textContent).toBe('')
    expect(glyphTone()).toBe(darkTheme.text.primary)
  })

  it("draws its glyph at the icon's size, in a rail and stacked", () => {
    renderThemed(
      <>
        <SidebarItem icon="home" label="Home" />
        <Sidebar aria-label="Stacked" layout="stacked">
          <SidebarItem icon="search" label="Search" />
        </Sidebar>
      </>
    )
    const boxes = hostsOf('View').filter((view) => view['aria-hidden'] === true)
    expect(boxes.map((box) => painted(box))).toEqual([
      expect.objectContaining({ width: 20, height: 20, flexShrink: 0 }),
      expect.objectContaining({ width: 24, height: 24, flexShrink: 0 }),
    ])
  })

  it('shows its label, or its content, away from the anchored edge in an open rail', () => {
    renderThemed(
      <Sidebar aria-label="Rail" isOpen anchor="right" variant="outlined">
        <SidebarItem icon="home" label="Home" data-testid="home" />
        <SidebarItem icon="folder" label="Files">
          <span data-testid="badge">3</span>
        </SidebarItem>
        <SidebarItem icon="search" label="Search">
          {7}
        </SidebarItem>
      </Sidebar>
    )
    expect(painted('home')).toMatchObject({
      justifyContent: 'flex-end',
      borderColor: darkTheme.border.light,
    })
    expect(document.body.textContent).toContain('Home')
    expect(document.querySelector('[data-testid="badge"]')?.textContent).toBe('3')
    expect(document.body.textContent).toContain('7')
    const label = hostsOf('Text').find((text) => text.children === 'Home')
    expect(painted(label ?? {})).toMatchObject({ color: darkTheme.text.primary, fontWeight: '400' })
  })

  it('fills a selected item, tints it while pressed, and draws it in the palette', () => {
    renderThemed(
      <Sidebar aria-label="Rail" isOpen variant="outlined">
        <SidebarItem icon="home" label="Home" data-testid="home" isSelected />
      </Sidebar>
    )
    expect(hostProps('home')['aria-selected']).toBe(true)
    expect(painted('home')).toMatchObject({ backgroundColor: alpha(main, 0.16), borderColor: main })
    expect(glyphTone()).toBe(main)
    act(() => finger.down('home'))
    expect(painted('home').backgroundColor).toBe(alpha(main, 0.24))
  })

  it('tints an unselected item while pressed, but a plain or disabled one', () => {
    renderThemed(
      <>
        <SidebarItem icon="home" label="Home" data-testid="home" />
        <SidebarItem icon="home" label="Plain" data-testid="plain" variant="plain" isSelected />
        <SidebarItem icon="home" label="Off" data-testid="off" disabled />
      </>
    )
    act(() => finger.down('home'))
    expect(painted('home').backgroundColor).toBe(alpha(main, 0.125))
    act(() => finger.down('plain'))
    expect(painted('plain').backgroundColor).toBe('transparent')
    expect(painted('off')).toMatchObject({ opacity: 0.5 })
    expect(hostProps('off').disabled).toBe(true)
  })

  it('calls onClick, then onSelect, and opens its href unless the app navigates', () => {
    const order: string[] = []
    renderThemed(
      <>
        <SidebarItem
          icon="home"
          label="Home"
          data-testid="home"
          href="https://example.com"
          onClick={() => order.push('click')}
          onSelect={() => order.push('select')}
        />
        <SidebarItem
          icon="search"
          label="Search"
          data-testid="search"
          href="/search"
          onClick={(event) => event.preventDefault()}
        />
        <SidebarItem icon="folder" label="Files" data-testid="files" />
      </>
    )
    expect(hostProps('home').role).toBe('link')
    act(() => call('home', 'onPress', press()))
    expect(order).toEqual(['click', 'select'])
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com')
    act(() => call('search', 'onPress', press()))
    act(() => call('files', 'onPress', press()))
    expect(Linking.openURL).toHaveBeenCalledTimes(1)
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
    expect(painted('home')).toMatchObject({
      justifyContent: 'center',
      paddingLeft: 0,
      backgroundColor: 'transparent',
    })
    expect(painted('pill')).toMatchObject({
      width: 56,
      height: 32,
      backgroundColor: alpha(main, 0.24),
    })
    expect(painted('plain-pill').backgroundColor).toBe('transparent')
    const label = hostsOf('Text').find((text) => text.children === 'Home')
    expect(painted(label ?? {})).toMatchObject({ color: main, fontWeight: '600' })
    act(() => finger.down('home'))
    expect(painted('home').backgroundColor).toBe('transparent')
  })

  it('strokes an icon of strokes in its tone, unfilled', () => {
    renderThemed(<SidebarItem icon="external_link" label="Open" />)
    expect(drawn('Svg').at(-1)).toMatchObject({ color: darkTheme.text.primary, fill: 'none' })
  })

  it('overrides its slots, then its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 } })
    renderThemed(
      <SidebarItem
        icon="home"
        label="Home"
        data-testid="home"
        style={sheet.own}
        slotProps={{ root: { 'aria-label': 'Start' } }}
      />
    )
    expect(painted('home').opacity).toBe(0.25)
    expect(hostProps('home')['aria-label']).toBe('Start')
  })
})
