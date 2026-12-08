import { act, render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-native/testing'
import { alpha } from '@umber-style/react-native'
import { rtl } from '@umber-style/rtl'
import { darkTheme } from '@gild-ui/core/theme'
import { configure } from '../engine'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Direction } from '../Direction'
import { call, hostProps, hostsOf, Linking, painted } from '../../vitest.react-native'
import { NavGroup, NavLink, NavTree } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const { primary, secondary } = darkTheme.palette

/** A press as the platform gives it, which the app may prevent. */
const press = () => {
  let prevented = false
  return {
    preventDefault: () => (prevented = true),
    isDefaultPrevented: () => prevented,
  }
}

describe('NavTree', () => {
  it('is a column of its groups and links', () => {
    renderThemed(
      <NavTree data-testid="tree">
        <NavGroup label="Components">
          <NavLink href="/a/">A</NavLink>
        </NavGroup>
        <NavLink href="/b/">B</NavLink>
      </NavTree>
    )
    expect(painted('tree')).toMatchObject({ flexDirection: 'column', gap: 8 })
    expect(hostsOf('Pressable').map((link) => link.role)).toEqual(['link', 'link'])
  })

  it('gives its links its color, which a link of its own color overrides', () => {
    renderThemed(
      <NavTree color="secondary">
        <NavLink href="/a/" isCurrent data-testid="tree">
          A
        </NavLink>
        <NavLink href="/b/" isCurrent color="primary" data-testid="own">
          B
        </NavLink>
      </NavTree>
    )
    expect(painted('tree').backgroundColor).toBe(alpha(secondary.main, 0.28))
    expect(painted('own').backgroundColor).toBe(alpha(primary.main, 0.28))
  })
})

describe('NavGroup', () => {
  it('is a heading over a column of its links', () => {
    renderThemed(
      <NavGroup
        label="Components"
        data-testid="group"
        slotProps={{ list: { 'data-testid': 'list' } }}
      >
        <NavLink href="/a/">A</NavLink>
        <NavLink href="/b/">B</NavLink>
      </NavGroup>
    )
    const heading = hostsOf('Text').find((text) => text.role === 'heading')
    expect(heading).toBeDefined()
    expect(painted(heading ?? {})).toMatchObject({
      paddingVertical: 8,
      paddingHorizontal: 16,
    })
    expect(document.querySelector('[data-testid="group"]')?.textContent).toBe('ComponentsAB')
    expect(painted('list')).toMatchObject({ gap: 2 })
    expect(hostsOf('Pressable')).toHaveLength(2)
  })

  it('folds under a row a finger opens and folds again', () => {
    renderThemed(
      <NavGroup label="Folding" isCollapsible slotProps={{ label: { 'data-testid': 'label' } }}>
        <NavLink href="/a/">A</NavLink>
      </NavGroup>
    )
    expect(hostProps('label')).toMatchObject({ role: 'button', 'aria-expanded': false })
    expect(painted('label')).toMatchObject({ flexDirection: 'row', borderRadius: 24 })
    act(() => call('label', 'onPress'))
    expect(hostProps('label')['aria-expanded']).toBe(true)
    act(() => call('label', 'onPress'))
    expect(hostProps('label')['aria-expanded']).toBe(false)
  })

  it('opens and closes as isOpen changes', () => {
    const group = (isOpen: boolean) => (
      <ThemeProvider theme={darkTheme}>
        <NavGroup
          label="Folding"
          isCollapsible
          isOpen={isOpen}
          slotProps={{ label: { 'data-testid': 'label' } }}
        >
          <NavLink href="/a/">A</NavLink>
        </NavGroup>
      </ThemeProvider>
    )
    const { rerender } = render(group(true))
    expect(hostProps('label')['aria-expanded']).toBe(true)
    rerender(group(false))
    expect(hostProps('label')['aria-expanded']).toBe(false)
  })

  it('points its arrow along the row closed, to the left right to left, and down open', () => {
    resetForTests()
    configure({ plugins: [rtl()] })
    const arrows = () => hostsOf('View').filter((view) => 'transform' in painted(view))
    const group = (direction: 'ltr' | 'rtl', isOpen: boolean) => (
      <ThemeProvider theme={darkTheme}>
        <Direction dir={direction}>
          <NavGroup label="Folding" isCollapsible isOpen={isOpen}>
            <NavLink href="/a/">A</NavLink>
          </NavGroup>
        </Direction>
      </ThemeProvider>
    )
    const { rerender } = render(group('rtl', false))
    expect(painted(arrows().at(-1) ?? {}).transform).toBe('scaleX(-1)')
    rerender(group('rtl', true))
    expect(painted(arrows().at(-1) ?? {}).transform).toBe('rotate(90deg)')
    rerender(group('ltr', false))
    const views = hostsOf('View')
    expect(painted(views.at(-1) ?? {})).not.toHaveProperty('transform')
  })

  it('takes the overrides of its slots, then its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <NavGroup
        label="Docs"
        data-testid="group"
        style={sheet.own}
        slotProps={{ label: { 'data-testid': 'label' } }}
      >
        <NavLink href="/a/">A</NavLink>
      </NavGroup>
    )
    expect(painted('group')).toMatchObject({ opacity: 0.5 })
    expect(hostProps('label').role).toBe('heading')
  })
})

describe('NavLink', () => {
  it('is a link row named by its children, opening its href on a press', () => {
    const onClick = vi.fn()
    renderThemed(
      <NavLink href="https://example.com" data-testid="link" onClick={onClick} target="_blank">
        Docs
      </NavLink>
    )
    expect(hostProps('link')).toMatchObject({
      role: 'link',
      accessibilityState: { selected: false },
    })
    expect(painted('link')).toMatchObject({
      flexDirection: 'row',
      backgroundColor: 'transparent',
      borderRadius: 24,
      paddingHorizontal: 16,
    })
    expect(hostProps('link')).not.toHaveProperty('target')
    const event = press()
    act(() => call('link', 'onPress', event))
    expect(onClick).toHaveBeenCalledWith(event)
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com')
  })

  it("leaves the address to the app's navigation when onClick prevents the press", () => {
    vi.mocked(Linking.openURL).mockClear()
    const navigate = vi.fn()
    renderThemed(
      <NavLink
        href="/profile"
        data-testid="link"
        onClick={(event) => {
          event.preventDefault()
          navigate('Profile')
        }}
      >
        Profile
      </NavLink>
    )
    act(() => call('link', 'onPress', press()))
    expect(navigate).toHaveBeenCalledWith('Profile')
    expect(Linking.openURL).not.toHaveBeenCalled()
  })

  it('fills the current one, selected, and washes a press', () => {
    renderThemed(
      <NavLink
        href="/"
        isCurrent
        data-testid="link"
        slotProps={{ label: { 'data-testid': 'name' } }}
      >
        Here
      </NavLink>
    )
    expect(hostProps('link').accessibilityState).toEqual({ selected: true })
    expect(painted('link').backgroundColor).toBe(alpha(primary.main, 0.28))
    expect(painted('name')).toMatchObject({ fontWeight: '600', flexGrow: 1 })
  })

  it('shows its note, and an arrow after an external one', () => {
    renderThemed(
      <NavLink
        href="https://example.com"
        isExternal
        note="v1"
        slotProps={{ note: { 'data-testid': 'note' }, label: { 'data-testid': 'name' } }}
      >
        Source
      </NavLink>
    )
    expect(painted('note')).toMatchObject({
      flexShrink: 0,
      fontSize: 12,
      color: darkTheme.text.secondary,
    })
    expect(painted('name').fontWeight).toBe('400')
    expect(hostsOf('View').some((view) => view['aria-hidden'] === true)).toBe(true)
  })

  it('has no note or arrow without them, and takes its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const { container } = renderThemed(
      <NavLink href="/" data-testid="link" style={sheet.own}>
        A
      </NavLink>
    )
    expect(painted('link')).toMatchObject({ opacity: 0.5 })
    expect(container.querySelectorAll('[data-host="Text"]')).toHaveLength(1)
  })
})
