import { fireEvent, screen } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { drawing } from '../../test/drawing'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { Icon } from '../Icon'
import { MenuList } from '../Menu'
import { StyleSheet } from '..'
import { MenuItem } from '.'

const { main } = darkTheme.palette.primary

/** A colour as its red, green, blue and alpha: from `rgba()` or `color(srgb ...)`. */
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

/** The colour an icon in the element of this test id is drawn in, on a phone (the web's inherits the row's). */
const iconColor = (testId: string) => drawing(testId)[0]?.props.color

describe('MenuItem as an option', () => {
  it('is `Select`\'s `role="option"` outside a list, telling `onSelect` of its value on a press', () => {
    const onSelect = vi.fn()
    renderThemed(
      <MenuItem value="a" data-testid="option" onSelect={onSelect} selected>
        Apple
      </MenuItem>
    )
    expect(platform.hostProps('option')).toMatchObject({
      role: 'option',
      'aria-selected': platform.select<unknown>({ web: 'true', native: true }),
    })
    expect(platform.textOf('option')).toBe('Apple')
    platform.press('option')
    expect(onSelect).toHaveBeenCalledWith('a')
  })

  it('tells nobody with no value, or while disabled, and takes no pointer then', () => {
    const onSelect = vi.fn()
    renderThemed(
      <>
        <MenuItem data-testid="none" onSelect={onSelect}>
          None
        </MenuItem>
        <MenuItem value="b" data-testid="off" onSelect={onSelect} disabled>
          Off
        </MenuItem>
      </>
    )
    platform.press('none')
    platform.press('off')
    expect(onSelect).not.toHaveBeenCalled()
    expect(platform.hostProps('off')['aria-disabled']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    expect(platform.painted('off').pointerEvents).toBe('none')
  })

  it('reserves a tick column with `multiple`, ticked while selected', () => {
    renderThemed(
      <>
        <MenuItem multiple selected slotProps={{ check: { 'data-testid': 'on' } }}>
          On
        </MenuItem>
        <MenuItem multiple slotProps={{ check: { 'data-testid': 'off' } }}>
          Off
        </MenuItem>
      </>
    )
    expect(drawing('on').length).toBeGreaterThan(0)
    expect(drawing('off')).toEqual([])
    expect(platform.painted('on').width).toBe(18)
  })

  it('is shaded while selected, more while highlighted too, and a little while highlighted alone', () => {
    renderThemed(
      <>
        <MenuItem data-testid="selected" selected>
          A
        </MenuItem>
        <MenuItem data-testid="both" selected highlighted>
          B
        </MenuItem>
        <MenuItem data-testid="highlighted" highlighted>
          C
        </MenuItem>
        <MenuItem data-testid="idle" textColor="secondary">
          D
        </MenuItem>
      </>
    )
    expect(channels(platform.painted('selected').backgroundColor)).toEqual(tint(main, 0.16))
    expect(channels(platform.painted('both').backgroundColor)).toEqual(tint(main, 0.24))
    expect(channels(platform.painted('highlighted').backgroundColor)).toEqual(tint(main, 0.12))
    expect(channels(platform.painted('idle').backgroundColor)).toEqual(
      platform.select({ web: [0, 0, 0, 0], native: [] })
    )
  })

  it('leaves the focus on its field: a press of the mouse is held back on the web', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="row">Row</MenuItem>
      </MenuList>
    )
    renderThemed(<MenuItem data-testid="option">Option</MenuItem>)
    const pressDown = (testId: string) =>
      platform.select({
        web: () => fireEvent.mouseDown(screen.getByTestId(testId)),
        native: () => true,
      })()
    expect(pressDown('option')).toBe(platform.select({ web: false, native: true }))
    expect(pressDown('row')).toBe(true)
  })
})

describe('MenuItem in a menu', () => {
  it('is a `menuitem` chosen by a press: its `onClick`, then its list `onSelect`', () => {
    const onClick = vi.fn()
    const onSelect = vi.fn()
    renderThemed(
      <MenuList onSelect={onSelect}>
        <MenuItem value="open" data-testid="row" onClick={onClick}>
          Open
        </MenuItem>
        <MenuItem value="off" data-testid="off" onClick={onClick} disabled>
          Off
        </MenuItem>
      </MenuList>
    )
    expect(platform.hostProps('row').role).toBe('menuitem')
    platform.press('row')
    platform.press('off')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('open')
  })

  it('is a radio or a checkbox row, ticked while selected: the roles a phone knows', () => {
    renderThemed(
      <MenuList>
        <MenuItem
          data-testid="radio"
          role="menuitemradio"
          selected
          slotProps={{ startIcon: { 'data-testid': 'radio-icon' } }}
        >
          Small
        </MenuItem>
        <MenuItem
          data-testid="checkbox"
          role="menuitemcheckbox"
          slotProps={{ startIcon: { 'data-testid': 'checkbox-icon' } }}
        >
          Wrap
        </MenuItem>
      </MenuList>
    )
    expect(platform.hostProps('radio')).toMatchObject({
      role: platform.select({ web: 'menuitemradio', native: 'radio' }),
      'aria-checked': platform.select<unknown>({ web: 'true', native: true }),
    })
    expect(platform.hostProps('checkbox')).toMatchObject({
      role: platform.select({ web: 'menuitemcheckbox', native: 'checkbox' }),
      'aria-checked': platform.select<unknown>({ web: 'false', native: false }),
    })
    expect(drawing('radio-icon').length).toBeGreaterThan(0)
    expect(drawing('checkbox-icon')).toEqual([])
    expect(iconColor('radio-icon')).toBe(platform.select({ web: undefined, native: main }))
  })

  it("takes its list's look, else the theme's default props, its own winning", () => {
    const themes = defineThemes(
      { dark: darkTheme },
      { MenuItem: { defaultProps: { color: 'secondary', dense: true } as const } }
    )
    renderThemed(
      <>
        <MenuList textColor="secondary" dense>
          <MenuItem
            data-testid="listed"
            slotProps={{ startIcon: { 'data-testid': 'listed-icon' } }}
            startIcon={<Icon name="check" size="sm" color="inherit" />}
          >
            Listed
          </MenuItem>
          <MenuItem data-testid="own" dense={false}>
            Own
          </MenuItem>
        </MenuList>
        <MenuList>
          <MenuItem data-testid="themed">Themed</MenuItem>
        </MenuList>
      </>,
      themes.dark
    )
    expect(platform.painted('listed').paddingTop).toBe(4)
    expect(platform.painted('own').paddingTop).toBeGreaterThan(4)
    expect(iconColor('listed-icon')).toBe(
      platform.select({ web: undefined, native: darkTheme.text.secondary })
    )
    expect(platform.painted('themed').paddingTop).toBe(4)
  })

  it('shows its shortcut, which it announces, or what `aria-keyshortcuts` says', () => {
    renderThemed(
      <MenuList>
        <MenuItem
          data-testid="copy"
          shortcut="Ctrl+C"
          slotProps={{ shortcut: { 'data-testid': 'keys' } }}
        >
          Copy
        </MenuItem>
        <MenuItem data-testid="zoom" shortcut="Ctrl+=" aria-keyshortcuts="Control+=">
          Zoom
        </MenuItem>
        <MenuItem data-testid="icon" shortcut={<Icon name="check" size="sm" />}>
          Icon
        </MenuItem>
      </MenuList>
    )
    expect(platform.textOf('keys')).toBe('Ctrl+C')
    expect(platform.hostProps('keys')['aria-hidden']).toBeTruthy()
    expect(platform.hostProps('copy')['aria-keyshortcuts']).toBe('Ctrl+C')
    expect(platform.hostProps('zoom')['aria-keyshortcuts']).toBe('Control+=')
    expect(platform.hostProps('icon')['aria-keyshortcuts']).toBeUndefined()
  })

  it('draws a line under itself with `divider`, and no side room with `disableGutters`', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="row" divider disableGutters>
          Row
        </MenuItem>
      </MenuList>
    )
    expect(platform.painted('row')).toMatchObject({
      borderBottomWidth: Number.parseFloat(String(darkTheme.borderWidths.thin)),
      paddingInlineStart: 0,
      paddingInlineEnd: 0,
    })
  })

  it('is filled while a finger holds it, on a phone (the web fills it while it has the focus)', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="row">Row</MenuItem>
        <MenuItem data-testid="off" disabled>
          Off
        </MenuItem>
      </MenuList>
    )
    platform.pressIn('row')
    platform.pressIn('off')
    expect(channels(platform.painted('row').backgroundColor)).toEqual(
      platform.select({ web: [0, 0, 0, 0], native: tint(main, 0.12) })
    )
    expect(channels(platform.painted('off').backgroundColor)).toEqual(
      platform.select({ web: [0, 0, 0, 0], native: [] })
    )
  })

  it('keeps a control of its own beside it, hidden from the screen reader unless announced', () => {
    renderThemed(
      <MenuList>
        <MenuItem
          data-testid="row"
          secondaryAction={<Icon name="close" size="sm" />}
          slotProps={{
            secondaryAction: { 'data-testid': 'action' },
            entry: { 'data-testid': 'entry' },
          }}
        >
          Tab
        </MenuItem>
        <MenuItem
          secondaryAction={<Icon name="close" size="sm" />}
          shouldAnnounceSecondaryAction
          slotProps={{ secondaryAction: { 'data-testid': 'announced' } }}
        >
          Other
        </MenuItem>
      </MenuList>
    )
    expect(platform.hostProps('entry').role).toBe('none')
    expect(platform.hostName('row')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
    expect(platform.hostProps('action')['aria-hidden']).toBeTruthy()
    expect(platform.hostProps('announced')['aria-hidden']).toBeUndefined()
  })

  it('is described by its `note`: a tooltip on the web, its hint on a phone', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="row" disabled note="Coming later">
          Share
        </MenuItem>
      </MenuList>
    )
    const props = platform.hostProps('row')
    expect(
      platform.select({
        web: () => document.getElementById(String(props['aria-describedby']))?.textContent,
        native: () => props.accessibilityHint,
      })()
    ).toBe('Coming later')
  })

  it("takes `style`, `as`, its id, every slot's `slotProps` and the theme's looks", () => {
    const { wide, raised } = StyleSheet.create({
      wide: { minWidth: 120 },
      raised: { marginTop: 3 },
    })
    const themes = defineThemes(
      { dark: darkTheme },
      { MenuItem: { styleOverrides: { root: { marginBottom: 2 }, label: { marginLeft: 1 } } } }
    )
    renderThemed(
      <MenuList>
        <MenuItem
          data-testid="row"
          as="div"
          id="rename"
          style={wide}
          aria-describedby="hint"
          slotProps={{
            root: { style: raised },
            label: { 'data-testid': 'label' },
            startIcon: { 'data-testid': 'start' },
          }}
          startIcon={<Icon name="edit_note" size="sm" />}
        >
          Rename
        </MenuItem>
      </MenuList>,
      themes.dark
    )
    expect(platform.hostProps('row')).toMatchObject({ id: 'rename', 'aria-describedby': 'hint' })
    expect(platform.hostName('row')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
    expect(platform.painted('row')).toMatchObject({ minWidth: 120, marginTop: 3, marginBottom: 2 })
    expect(platform.painted('label')).toMatchObject({ marginLeft: 1 })
    expect(platform.textOf('label')).toBe('Rename')
    expect(drawing('start').length).toBeGreaterThan(0)
  })
})

describe('MenuItem with a submenu', () => {
  const entry = { top: 100, left: 50, width: 160, height: 32 }
  const surface = { width: 160, height: 80 }
  const window = { top: 0, left: 0, width: 400, height: 800 }

  const ui = (onSelect = vi.fn(), rect = entry) => {
    const result = renderThemed(
      <MenuList onSelect={onSelect} data-testid="menu">
        <MenuItem
          data-testid="share"
          slotProps={{
            entry: { 'data-testid': 'entry' },
            submenuIcon: { 'data-testid': 'chevron' },
          }}
          submenu={
            <MenuItem value="link" data-testid="link">
              Copy link
            </MenuItem>
          }
        >
          Share
        </MenuItem>
        <MenuItem data-testid="empty" submenu={[]} emptyLabel="Coming soon">
          Empty
        </MenuItem>
        <MenuItem data-testid="bare" submenu={null}>
          Bare
        </MenuItem>
      </MenuList>
    )
    overlay.placeHost('entry', rect)
    return result
  }

  it('opens it on a press, beside itself, says so, and a choice there is the menu own', () => {
    const onSelect = vi.fn()
    ui(onSelect)
    expect(platform.hostProps('share')).toMatchObject({
      'aria-haspopup': 'menu',
      'aria-expanded': platform.select<unknown>({ web: 'false', native: false }),
    })
    expect(drawing('chevron').length).toBeGreaterThan(0)
    platform.press('share')
    expect(platform.hostProps('share')['aria-expanded']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    overlay.layOutAround('link', { surface, layer: window })
    expect(overlay.placedAround('link')).toMatchObject({ top: 100, left: 210 })
    platform.press('link')
    expect(onSelect).toHaveBeenCalledWith('link')
  })

  it('opens on the other side for want of room, and under itself with room on neither', () => {
    ui(vi.fn(), { ...entry, left: 230 })
    platform.press('share')
    overlay.layOutAround('link', { surface, layer: window })
    expect(overlay.placedAround('link')).toMatchObject({ top: 100, left: 70 })
    platform.press('share')
    overlay.layOutAround('link', { surface: { width: 300, height: 80 }, layer: window })
    expect(overlay.placedAround('link')).toMatchObject({ top: 132 })
  })

  it('shows `emptyLabel` in an empty submenu, and nothing with none', () => {
    ui()
    platform.press('empty')
    expect(screen.getByText('Coming soon')).toBeTruthy()
    platform.press('bare')
    expect(screen.queryByText('Coming soon') === null).toBe(
      platform.select({ web: false, native: false })
    )
  })

  it('closes on a press beside it or the back button, on a phone', () => {
    ui()
    platform.press('share')
    platform.select({
      web: () => {},
      native: () => {
        overlay.pressBackdrop()
        expect(screen.queryByTestId('link')).toBeNull()
        platform.press('share')
        overlay.escape()
      },
    })()
    expect(screen.queryByTestId('link') === null).toBe(
      platform.select({ web: false, native: true })
    )
  })

  it('opens a disabled row of its own on no press', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="off" disabled submenu={<MenuItem data-testid="inner">In</MenuItem>}>
          Off
        </MenuItem>
      </MenuList>
    )
    platform.press('off')
    platform.focus('off')
    expect(screen.queryByTestId('inner')).toBeNull()
  })
})

describe('MenuItem on the web', () => {
  // A phone's views report no keys, no pointer moves and no keyboard focus: what follows runs on the web
  // alone, and a phone is left as it was.
  const web = (act: () => void) => platform.select({ web: act, native: () => {} })()
  const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
  const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })
  const key = (testId: string, init: KeyboardEventInit) =>
    web(() => fireEvent.keyDown(screen.getByTestId(testId), init))

  const menu = (
    <MenuList data-testid="menu">
      <MenuItem
        data-testid="share"
        slotProps={{ entry: { 'data-testid': 'entry' } }}
        submenu={
          <>
            <MenuItem data-testid="mail">Mail</MenuItem>
            <MenuItem data-testid="link">Link</MenuItem>
          </>
        }
      >
        Share
      </MenuItem>
      <MenuItem data-testid="next">Next</MenuItem>
    </MenuList>
  )

  afterEach(() => overlay.setRtl(false))

  it('chooses a row by Enter on the way down and Space on the way up', () => {
    const onSelect = vi.fn()
    renderThemed(
      <MenuList onSelect={onSelect}>
        <MenuItem value="a" data-testid="a">
          A
        </MenuItem>
      </MenuList>
    )
    key('a', { key: 'Enter' })
    web(() => fireEvent.keyUp(screen.getByTestId('a'), { key: ' ' }))
    expect(onSelect).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
  })

  it('takes the focus as the pointer moves over it, unless it is disabled or has it', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="a">A</MenuItem>
        <MenuItem data-testid="off" disabled>
          Off
        </MenuItem>
      </MenuList>
    )
    web(() => fireEvent.pointerMove(screen.getByTestId('a')))
    web(() => fireEvent.pointerMove(screen.getByTestId('a')))
    web(() => fireEvent.pointerMove(screen.getByTestId('off')))
    expect(focused()).toBe(onWeb('a'))
  })

  it('takes `focusVisibleClassName` while the keyboard focuses it, and focuses itself with `autoFocus`', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="a" autoFocus focusVisibleClassName="ring" className="own">
          A
        </MenuItem>
        <MenuItem data-testid="b">B</MenuItem>
      </MenuList>
    )
    expect(focused()).toBe(onWeb('a'))
    const classes = () => String(platform.hostProps('a').class ?? platform.hostProps('a').className)
    expect(classes().includes('ring')).toBe(platform.select({ web: true, native: false }))
    platform.focus('b')
    expect(classes()).not.toContain('ring')
  })

  it('opens its submenu as it takes the focus, which leaving the row and the submenu closes', () => {
    renderThemed(menu)
    platform.focus('share')
    expect(screen.queryByTestId('mail') !== null).toBe(
      platform.select({ web: true, native: false })
    )
    web(() =>
      fireEvent.blur(screen.getByTestId('share'), { relatedTarget: screen.getByTestId('mail') })
    )
    expect(screen.queryByTestId('mail') !== null).toBe(
      platform.select({ web: true, native: false })
    )
    platform.focus('next')
    expect(screen.queryByTestId('mail')).toBeNull()
  })

  it('goes into its submenu by the inward key, Enter or Space, and back out by the outward key or Escape', () => {
    renderThemed(menu)
    platform.focus('share')
    key('share', { key: 'ArrowRight' })
    expect(focused()).toBe(onWeb('mail'))
    key('mail', { key: 'ArrowDown' })
    key('link', { key: 'Tab' })
    expect(focused()).toBe(onWeb('link'))
    key('link', { key: 'ArrowLeft' })
    expect(focused()).toBe(onWeb('share'))
    expect(screen.queryByTestId('mail')).toBeNull()
    key('share', { key: 'Enter' })
    expect(focused()).toBe(onWeb('mail'))
    key('mail', { key: 'Escape' })
    expect(focused()).toBe(onWeb('share'))
    key('share', { key: 'a' })
    expect(screen.queryByTestId('mail')).toBeNull()
  })

  it('swaps the inward and outward keys right to left, and leaves the row own keys to its list', () => {
    overlay.setRtl(true)
    renderThemed(menu)
    platform.focus('share')
    key('share', { key: 'ArrowLeft' })
    expect(focused()).toBe(onWeb('mail'))
    key('mail', { key: 'ArrowRight' })
    expect(focused()).toBe(onWeb('share'))
    key('share', { key: 'ArrowDown' })
    expect(focused()).toBe(onWeb('next'))
  })

  it('focuses no row of a submenu that has no enabled one', () => {
    renderThemed(
      <MenuList>
        <MenuItem data-testid="row" submenu={<MenuItem disabled>Off</MenuItem>}>
          Row
        </MenuItem>
      </MenuList>
    )
    platform.focus('row')
    key('row', { key: 'ArrowRight' })
    expect(focused()).toBe(onWeb('row'))
  })
})
