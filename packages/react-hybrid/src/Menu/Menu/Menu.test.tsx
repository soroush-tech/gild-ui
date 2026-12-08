import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '../../../test/overlay'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { Button } from '../../Button'
import { MenuItem } from '../../MenuItem'
import { ThemeProvider } from '../../ThemeProvider'
import { StyleSheet } from '../..'
import { Menu, MenuDivider, type MenuProps } from '..'

/** Renders under the dark theme, which a `rerender` keeps. */
const mount = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>,
  })

const window = { top: 0, left: 0, width: 400, height: 800 }
const surface = { width: 160, height: 100 }
const trigger = { top: 100, left: 50, width: 80, height: 30 }
/** The least room to the layer's edges: `theme.space[2]`, in pixels. */
const margin = Number.parseFloat(String(darkTheme.space[2]))

const slotProps = {
  root: { 'data-testid': 'root' },
  paper: { 'data-testid': 'paper' },
  list: { 'data-testid': 'list' },
}

const ui = (props: Partial<MenuProps> = {}) => (
  <Menu trigger={<Button data-testid="trigger">Edit</Button>} slotProps={slotProps} {...props}>
    <MenuItem value="cut" data-testid="cut">
      Cut
    </MenuItem>
    <MenuDivider data-testid="divider" />
    <MenuItem value="copy" data-testid="copy">
      Copy
    </MenuItem>
  </Menu>
)

/** Opens the menu by its trigger, and lays its list out against it in the window. */
const openAt = (rect = trigger, layer = window) => {
  platform.press('trigger')
  overlay.placeHost('root', rect)
  overlay.layOut('paper', { surface, layer })
}

/** The test id of the element the keyboard's focus is on: none on a phone. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })

/** The focus leaves the menu: to an element outside it on the web, a press of the backdrop on a phone. */
const leave = () =>
  platform.select({
    web: () => fireEvent.blur(screen.getByTestId('cut'), { relatedTarget: document.body }),
    native: () => overlay.pressBackdrop(),
  })()

afterEach(() => {
  overlay.setRtl(false)
})

describe('Menu', () => {
  it('opens on a press of its trigger, which it names and controls, and focuses its first row', () => {
    const onOpen = vi.fn()
    renderThemed(ui({ onOpen }))
    expect(screen.queryByTestId('list')).toBeNull()
    expect(platform.hostProps('trigger')).toMatchObject({
      'aria-expanded': platform.select<unknown>({ web: 'false', native: false }),
    })
    platform.press('trigger')
    expect(onOpen).toHaveBeenCalledOnce()
    const list = platform.hostProps('list')
    expect(list).toMatchObject({
      role: 'menu',
      'aria-labelledby': platform.hostProps('trigger').id,
    })
    expect(platform.hostProps('trigger')).toMatchObject({
      'aria-haspopup': 'menu',
      'aria-expanded': platform.select<unknown>({ web: 'true', native: true }),
    })
    expect(platform.hostProps('trigger')['aria-controls']).toBe(list.id)
    expect(platform.hostProps('divider').role).toBe('separator')
    expect(focused()).toBe(onWeb('cut'))
  })

  it('closes on a press of its trigger again, and on a chosen row, with why, the focus back on the trigger', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    renderThemed(ui({ onClose, onSelect }))
    platform.press('trigger')
    platform.press('trigger')
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'triggerClick')
    expect(screen.queryByTestId('list')).toBeNull()
    platform.press('trigger')
    platform.press('copy')
    expect(onSelect).toHaveBeenCalledWith('copy')
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'select')
    expect(screen.queryByTestId('list')).toBeNull()
    expect(focused()).toBe(onWeb('trigger'))
  })

  it('closes on Escape (the back button, the screen reader escape) and when the focus leaves it (a press beside it)', () => {
    const onClose = vi.fn()
    renderThemed(ui({ onClose }))
    platform.press('trigger')
    overlay.escape()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'escapeKey')
    expect(focused()).toBe(onWeb('trigger'))
    platform.press('trigger')
    leave()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'blur')
    expect(screen.queryByTestId('list')).toBeNull()
  })

  it('stays open while the focus moves inside it', () => {
    const onClose = vi.fn()
    renderThemed(ui({ onClose }))
    platform.press('trigger')
    platform.select({
      web: () =>
        fireEvent.blur(screen.getByTestId('cut'), { relatedTarget: screen.getByTestId('copy') }),
      native: () => {},
    })()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('is controlled by `isOpen`, asking through `onOpen` and `onClose`', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const { rerender } = mount(ui({ isOpen: false, onOpen, onClose }))
    platform.press('trigger')
    expect(onOpen).toHaveBeenCalledOnce()
    expect(screen.queryByTestId('list')).toBeNull()
    rerender(ui({ isOpen: true, onOpen, onClose }))
    platform.press('cut')
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'select')
    expect(screen.getByTestId('list')).toBeTruthy()
  })

  it('opens by default with `defaultOpen`, and runs the trigger own handlers too', () => {
    const onClick = vi.fn()
    renderThemed(
      <Menu
        defaultOpen
        trigger={
          <Button data-testid="trigger" onClick={onClick}>
            Edit
          </Button>
        }
        slotProps={slotProps}
      >
        <MenuItem value="cut">Cut</MenuItem>
      </Menu>
    )
    expect(screen.getByTestId('list')).toBeTruthy()
    platform.press('trigger')
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.queryByTestId('list')).toBeNull()
  })

  it('hands the trigger element to its own ref, of either kind', () => {
    const objectRef = { current: null as unknown }
    const callbackRef = vi.fn()
    renderThemed(
      <>
        <Menu
          trigger={
            <Button ref={objectRef as never} data-testid="one">
              One
            </Button>
          }
        >
          <MenuItem>Cut</MenuItem>
        </Menu>
        <Menu
          trigger={
            <Button ref={callbackRef} data-testid="two">
              Two
            </Button>
          }
        >
          <MenuItem>Cut</MenuItem>
        </Menu>
        <Menu trigger={<Button data-testid="three">Three</Button>}>
          <MenuItem>Cut</MenuItem>
        </Menu>
      </>
    )
    // A phone's stand-in views hold no node: each is given one where it is.
    platform.select({
      web: () => {},
      native: () => {
        overlay.placeHost('one', trigger)
        overlay.placeHost('two', trigger)
        overlay.placeHost('three', trigger)
      },
    })()
    expect(objectRef.current).not.toBeNull()
    expect(callbackRef).toHaveBeenCalledWith(expect.anything())
  })

  it('is placed under its trigger at its start edge, see-through until placed', () => {
    renderThemed(ui())
    platform.press('trigger')
    expect(platform.painted('paper').opacity).toBe(platform.select({ web: 1, native: 0 }))
    overlay.placeHost('root', trigger)
    overlay.layOut('paper', { surface, layer: window })
    expect(platform.painted('paper').opacity ?? 1).not.toBe(0)
    expect(overlay.placedAt('paper')).toMatchObject({ top: 130, left: 50 })
  })

  it('lines up with the end edge with `align="end"`, flipped above for want of room below', () => {
    renderThemed(ui({ align: 'end' }))
    openAt({ ...trigger, top: 760, left: 250 })
    expect(overlay.placedAt('paper')).toMatchObject({ top: 660, left: 170 })
  })

  it('is as high as the layer allows, less the margin at both ends', () => {
    renderThemed(ui())
    openAt()
    // The web's is the window's height (the test document's own 768 pixels), the phone's its layer's.
    expect(platform.painted('paper').maxHeight).toBe(
      platform.select({ web: 768, native: 800 }) - 2 * margin
    )
  })

  it('shows its rows from data, and `emptyLabel` as one disabled row when it has none', () => {
    const onSelect = vi.fn()
    const { rerender } = mount(
      <Menu
        defaultOpen
        trigger={<Button>Edit</Button>}
        slotProps={slotProps}
        onSelect={onSelect}
        items={[
          { value: 'cut', label: 'Cut' },
          { type: 'divider' },
          { value: 'copy', label: 'Copy' },
        ]}
      />
    )
    expect(platform.textOf('list')).toBe('CutCopy')
    rerender(
      <Menu
        defaultOpen
        trigger={<Button>Edit</Button>}
        slotProps={slotProps}
        items={[]}
        emptyLabel="Nothing"
      />
    )
    expect(platform.textOf('list')).toBe('Nothing')
    rerender(
      <Menu defaultOpen trigger={<Button>Edit</Button>} slotProps={slotProps} emptyLabel="Nothing">
        {[]}
      </Menu>
    )
    expect(platform.textOf('list')).toBe('Nothing')
    rerender(<Menu defaultOpen trigger={<Button>Edit</Button>} slotProps={slotProps} items={[]} />)
    expect(platform.textOf('list')).toBe('')
  })

  it('names its list by `aria-label`, takes its `id` and gives the list its `data-*` and `aria-*`', () => {
    renderThemed(
      ui({
        defaultOpen: true,
        'aria-label': 'Edit menu',
        id: 'edit',
        'aria-describedby': 'hint',
      } as Partial<MenuProps>)
    )
    expect(platform.hostProps('list')).toMatchObject({
      id: 'edit',
      'aria-label': 'Edit menu',
      'aria-describedby': 'hint',
    })
    expect(platform.hostProps('list')['aria-labelledby']).toBeUndefined()
  })

  it('gives its rows the look it is given, or the theme default props', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Menu: {
          defaultProps: {
            color: 'secondary',
            size: 'sm',
            dense: true,
            textColor: 'secondary',
            elevation: 2,
            layer: 'tooltip',
            marginThreshold: 1,
            align: 'end',
            borderRadius: 'md',
          } as const,
        },
      }
    )
    renderThemed(ui({ defaultOpen: true }), themes.dark)
    expect(platform.painted('cut')).toMatchObject({ paddingTop: 4 })
    const paper = platform.painted('paper')
    expect(paper.zIndex).toBe(darkTheme.zOrder.tooltip)
    expect(paper.borderTopLeftRadius ?? paper.borderRadius).toBe(
      Number.parseFloat(String(darkTheme.radii.md))
    )
  })

  it("takes `style`, `slotProps` and the theme's looks on its root, its surface and its lists", () => {
    const { wide, tall, raised } = StyleSheet.create({
      wide: { minWidth: 120 },
      tall: { minHeight: 40 },
      raised: { paddingTop: 3 },
    })
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Menu: {
          styleOverrides: {
            root: { marginTop: 2 },
            paper: { marginLeft: 5 },
            list: { paddingBottom: 7 },
          },
        },
      }
    )
    renderThemed(
      ui({
        defaultOpen: true,
        style: wide,
        slotProps: {
          root: { 'data-testid': 'root', style: tall },
          paper: { 'data-testid': 'paper' },
          list: { 'data-testid': 'list', style: raised },
        },
      }),
      themes.dark
    )
    expect(platform.painted('root')).toMatchObject({ minWidth: 120, minHeight: 40, marginTop: 2 })
    expect(platform.painted('paper')).toMatchObject({ marginLeft: 5 })
    expect(platform.painted('list')).toMatchObject({ paddingTop: 3, paddingBottom: 7 })
  })

  it('opens a submenu beside its row, and a choice there closes the whole menu', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    renderThemed(
      <Menu
        trigger={<Button data-testid="trigger">Edit</Button>}
        slotProps={slotProps}
        onClose={onClose}
        onSelect={onSelect}
      >
        <MenuItem
          data-testid="share"
          slotProps={{ entry: { 'data-testid': 'entry' } }}
          submenu={
            <MenuItem value="link" data-testid="link">
              Copy link
            </MenuItem>
          }
        >
          Share
        </MenuItem>
      </Menu>
    )
    platform.press('trigger')
    platform.press('share')
    platform.press('link')
    expect(onSelect).toHaveBeenCalledWith('link')
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'select')
    expect(screen.queryByTestId('link')).toBeNull()
  })
})

describe('Menu on the web', () => {
  // A phone's views report no keys: what follows is the web's alone, and nothing on a phone.
  const keyed = (testId: string, key: string) => platform.keyDown(testId, key)

  it('opens from its trigger by Down or Up, and leaves any other key to it', () => {
    const onKeyDown = vi.fn()
    renderThemed(
      <Menu
        trigger={
          <Button data-testid="trigger" onKeyDown={onKeyDown}>
            Edit
          </Button>
        }
        slotProps={slotProps}
      >
        <MenuItem>Cut</MenuItem>
      </Menu>
    )
    keyed('trigger', 'a')
    expect(screen.queryByTestId('list')).toBeNull()
    keyed('trigger', 'ArrowDown')
    expect(screen.queryByTestId('list') !== null).toBe(
      platform.select({ web: true, native: false })
    )
    keyed('trigger', 'ArrowUp')
    expect(onKeyDown).toHaveBeenCalledTimes(platform.select({ web: 3, native: 0 }))
  })

  it('steps by Left and Right with `onStep`, swapped right to left, and tells `onKeyDown` after', () => {
    const onStep = vi.fn()
    const onKeyDown = vi.fn()
    renderThemed(ui({ defaultOpen: true, onStep, onKeyDown }))
    keyed('cut', 'ArrowRight')
    keyed('cut', 'ArrowLeft')
    overlay.setRtl(true)
    keyed('cut', 'ArrowRight')
    expect(onStep.mock.calls).toEqual(platform.select({ web: [[1], [-1], [-1]], native: [] }))
    expect(onKeyDown).toHaveBeenCalledTimes(platform.select({ web: 3, native: 0 }))
  })

  it('leaves Left and Right alone without `onStep`', () => {
    renderThemed(ui({ defaultOpen: true }))
    keyed('cut', 'ArrowRight')
    expect(screen.getByTestId('list')).toBeTruthy()
  })

  it('moves the focus between its rows by the arrows, past the divider, round the ends', () => {
    renderThemed(ui({ defaultOpen: true }))
    keyed('cut', 'ArrowDown')
    expect(focused()).toBe(onWeb('copy'))
    keyed('copy', 'ArrowDown')
    expect(focused()).toBe(onWeb('cut'))
    keyed('cut', 'c')
    expect(focused()).toBe(onWeb('copy'))
    keyed('copy', 'Shift')
    expect(focused()).toBe(onWeb('copy'))
  })
})
