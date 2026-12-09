import type { ReactNode } from 'react'
import { View } from 'react-native'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { MenuItem } from '../MenuItem'
import { call, hostProps, hostsOf, painted } from '../../vitest.react-native'
import {
  ContextMenu,
  Menu,
  MenuDivider,
  MenuItems,
  MenuList,
  useMenuListContext,
  type MenuProps,
} from '.'

type Measure = (x: number, y: number, width: number, height: number) => void
const measured = (x: number, y: number, width: number, height: number) => ({
  measureInWindow: vi.fn((callback: Measure) => callback(x, y, width, height)),
})
// The trigger: 80 x 40 at (20, 100); the host's layer: the whole 400 x 800 window.
const anchor = measured(20, 100, 80, 40)
const window = measured(0, 0, 400, 800)

const renderThemed = (ui: ReactNode, theme = darkTheme) =>
  render(
    <ThemeProvider theme={theme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )
const isShown = (testID: string) => document.querySelector(`[data-testid="${testID}"]`) !== null

const rows = [
  <MenuItem key="cut" value="cut" data-testid="cut">
    Cut
  </MenuItem>,
  <MenuDivider key="divider" data-testid="divider" />,
  <MenuItem key="paste" value="paste" disabled data-testid="paste">
    Paste
  </MenuItem>,
]

const menu = (props: Partial<MenuProps> = {}) => (
  <Menu
    trigger={<View testID="trigger" />}
    slotProps={{ paper: { 'data-testid': 'paper' }, root: { 'data-testid': 'root' } }}
    data-testid="list"
    {...props}
  >
    {props.children ?? rows}
  </Menu>
)

/** The layer of the open menu: the last view with a ref that is laid out. */
const layer = () =>
  hostsOf('View').findLast((props) => typeof props.ref === 'function' && 'onLayout' in props)!
/** Lays the menu out as the platform does: the trigger and the layer measured, the list `w` x `h`. */
const layOut = (width = 160, height = 100) =>
  act(() => {
    call('root', 'ref', anchor)
    call(layer(), 'ref', window)
    call('paper', 'onLayout', { nativeEvent: { layout: { width, height } } })
  })

describe('Menu', () => {
  it('opens its list from the trigger, hidden until laid out, then placed under it', () => {
    const onOpen = vi.fn()
    renderThemed(menu({ onOpen }))
    expect(hostProps('trigger')).toMatchObject({ 'aria-haspopup': 'menu', 'aria-expanded': false })
    act(() => call('trigger', 'onClick', {}))
    expect(onOpen).toHaveBeenCalledOnce()
    expect(hostProps('trigger')['aria-expanded']).toBe(true)
    expect(painted('paper')).toMatchObject({ opacity: 0 })
    layOut()
    expect(painted('paper')).toMatchObject({ top: 140, left: 20, minWidth: 160 })
    expect(hostProps('list').role).toBe('menu')
    expect(hostProps('divider').role).toBe('separator')
  })

  it('flips above the trigger where there is no room under it, and lines up with its end', () => {
    const low = measured(200, 700, 80, 40)
    renderThemed(menu({ defaultOpen: true, align: 'end' }))
    act(() => {
      call('root', 'ref', low)
      call(layer(), 'ref', window)
      call('paper', 'onLayout', { nativeEvent: { layout: { width: 160, height: 100 } } })
    })
    expect(painted('paper')).toMatchObject({ top: 600, left: 120 })
  })

  it('places itself again as its layer is laid out again', () => {
    renderThemed(menu({ defaultOpen: true }))
    layOut()
    anchor.measureInWindow.mockClear()
    act(() => call(layer(), 'onLayout'))
    expect(anchor.measureInWindow).toHaveBeenCalledOnce()
  })

  it('closes on a press of a row, telling its value, of the trigger, or away from the list', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    const onClick = vi.fn()
    renderThemed(
      menu({
        onClose,
        onSelect,
        trigger: <View testID="trigger" {...({ onClick } as object)} />,
      })
    )
    act(() => call('trigger', 'onClick', {}))
    act(() => call('cut', 'onPress', { type: 'press' }))
    expect(onSelect).toHaveBeenCalledWith('cut')
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'select')
    expect(isShown('paper')).toBe(false)
    act(() => call('trigger', 'onClick', {}))
    act(() => call('trigger', 'onClick', {}))
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'triggerClick')
    expect(onClick).toHaveBeenCalledTimes(3)
    act(() => call('trigger', 'onClick', {}))
    const backdrop = hostsOf('Pressable').findLast((props) => props['aria-hidden'] === true)!
    act(() => call(backdrop, 'onPress'))
    expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'blur')
    expect(isShown('paper')).toBe(false)
  })

  it('is its owner s with isOpen: it asks, and does not move itself', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const { rerender } = renderThemed(menu({ isOpen: false, onOpen }))
    act(() => call('trigger', 'onClick', {}))
    expect(onOpen).toHaveBeenCalledOnce()
    expect(isShown('paper')).toBe(false)
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>{menu({ isOpen: true, onClose })}</PortalHost>
      </ThemeProvider>
    )
    act(() => call('cut', 'onPress', {}))
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'select')
    expect(isShown('paper')).toBe(true)
  })

  it('takes its rows as data, and says it is empty with its empty label', () => {
    const first = renderThemed(
      menu({ defaultOpen: true, items: [{ value: 'one', label: 'One' }, { type: 'divider' }] })
    )
    expect(hostsOf('Text').some((props) => props.children === 'One')).toBe(true)
    first.unmount()
    renderThemed(menu({ defaultOpen: true, items: [], emptyLabel: 'Nothing' }))
    const empty = hostsOf('Pressable').findLast((props) => props.role === 'menuitem')!
    expect(empty['aria-disabled']).toBe(true)
  })

  it('stays empty without rows or an empty label', () => {
    renderThemed(menu({ defaultOpen: true, children: [] }))
    expect(hostsOf('Pressable').some((props) => props.role === 'menuitem')).toBe(false)
  })

  it('names its list, and accepts what keys do', () => {
    renderThemed(
      menu({
        defaultOpen: true,
        'aria-label': 'Edit',
        id: 'edit',
        onStep: vi.fn(),
        onKeyDown: vi.fn(),
      })
    )
    expect(hostProps('list')).toMatchObject({ 'aria-label': 'Edit', id: 'edit' })
    expect(hostProps('list')).not.toHaveProperty('onStep')
  })

  it('takes its look from the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        Menu: {
          defaultProps: { elevation: 2, layer: 'tooltip', borderRadius: 'md', marginThreshold: 1 },
        },
      }
    )
    renderThemed(menu({ defaultOpen: true }), themes.light)
    expect(painted('paper')).toMatchObject({ elevation: 2, borderRadius: 8 })
    expect(painted(layer())).toMatchObject({ zIndex: darkTheme.zOrder.tooltip })
  })

  it('gives its rows the look it is given', () => {
    renderThemed(menu({ defaultOpen: true, textColor: 'secondary', dense: true }))
    const label = hostsOf('Text').findLast((props) => props.children === 'Cut')!
    expect(painted(label)).toMatchObject({ color: darkTheme.text.secondary })
  })
})

describe('MenuList', () => {
  it('is a column of rows, telling select of a chosen row with a value, ignoring keys', () => {
    const onSelect = vi.fn()
    renderThemed(
      <MenuList
        data-testid="list"
        onSelect={onSelect}
        shouldWrap
        shouldAutoFocus
        onKeyDown={vi.fn()}
      >
        <MenuItem value="a" data-testid="a">
          A
        </MenuItem>
        <MenuItem data-testid="b">B</MenuItem>
      </MenuList>
    )
    act(() => call('a', 'onPress', {}))
    act(() => call('b', 'onPress', {}))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith('a')
    expect(painted('list')).toMatchObject({ paddingTop: 4 })
  })

  it('gives its look to a list inside it, and tells it of a choice there', () => {
    const outer = vi.fn()
    const looks: unknown[] = []
    function Probe() {
      looks.push(useMenuListContext()?.color)
      return null
    }
    renderThemed(
      <MenuList onSelect={outer} color="secondary">
        <MenuList>
          <MenuItem value="x" data-testid="x">
            X
          </MenuItem>
          <Probe />
        </MenuList>
      </MenuList>
    )
    act(() => call('x', 'onPress', {}))
    expect(outer).toHaveBeenCalledWith('x')
    expect(looks.at(-1)).toBe('secondary')
  })

  it('renders data rows in a list', () => {
    renderThemed(
      <MenuList>
        <MenuItems items={[{ label: 'Data' }]} />
      </MenuList>
    )
    expect(hostsOf('Text').some((props) => props.children === 'Data')).toBe(true)
  })
})

describe('ContextMenu', () => {
  const context = (props: Record<string, unknown> = {}) => (
    <ContextMenu
      target={<View testID="target" />}
      slotProps={{ paper: { 'data-testid': 'paper' } }}
      data-testid="list"
      {...props}
    >
      {rows}
    </ContextMenu>
  )
  const longPress = (x: number, y: number) =>
    act(() => call('target', 'onLongPress', { nativeEvent: { pageX: x, pageY: y } }))
  const layOutAt = () =>
    act(() => {
      call(layer(), 'ref', window)
      call('paper', 'onLayout', { nativeEvent: { layout: { width: 160, height: 100 } } })
    })

  it('opens where a long press of its target was, after the target s own', () => {
    const onLongPress = vi.fn()
    renderThemed(context({ target: <View testID="target" {...({ onLongPress } as object)} /> }))
    expect(isShown('paper')).toBe(false)
    longPress(120, 300)
    expect(onLongPress).toHaveBeenCalledOnce()
    layOutAt()
    expect(painted('paper')).toMatchObject({ top: 300, left: 120 })
  })

  it('closes on a press of a row, telling its value, or away from the list', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    renderThemed(context({ onClose, onSelect }))
    longPress(10, 10)
    act(() => call('cut', 'onPress', {}))
    expect(onSelect).toHaveBeenCalledWith('cut')
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'select')
    longPress(10, 10)
    const backdrop = hostsOf('Pressable').findLast((props) => props['aria-hidden'] === true)!
    act(() => call(backdrop, 'onPress'))
    expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'blur')
    expect(isShown('paper')).toBe(false)
  })

  it('opens where the app says when controlled, and leaves the long press to the app', () => {
    const onClose = vi.fn()
    renderThemed(
      context({ isOpen: true, anchorPosition: { top: 50, left: 60 }, onClose, onKeyDown: vi.fn() })
    )
    layOutAt()
    expect(painted('paper')).toMatchObject({ top: 50, left: 60 })
    longPress(1, 1)
    act(() => call('cut', 'onPress', {}))
    expect(onClose).toHaveBeenCalledOnce()
    expect(isShown('paper')).toBe(true)
  })

  it('stays closed when controlled with no point, and needs no target', () => {
    renderThemed(<ContextMenu isOpen>{rows}</ContextMenu>)
    expect(hostsOf('Pressable').some((props) => props.role === 'menuitem')).toBe(false)
  })

  it('takes its rows as data, its empty label, its name and the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { ContextMenu: { defaultProps: { elevation: 4, layer: 'tooltip', dense: true } } }
    )
    const first = renderThemed(
      <ContextMenu
        isOpen
        anchorPosition={{ top: 1, left: 1 }}
        items={[{ label: 'Data' }]}
        aria-label="Actions"
        id="ctx"
        data-testid="list"
        slotProps={{ paper: { 'data-testid': 'paper' } }}
      />,
      themes.light
    )
    expect(hostsOf('Text').some((props) => props.children === 'Data')).toBe(true)
    expect(hostProps('list')).toMatchObject({ 'aria-label': 'Actions', id: 'ctx' })
    expect(painted('paper')).toMatchObject({ elevation: 4 })
    first.unmount()
    renderThemed(
      <ContextMenu isOpen anchorPosition={{ top: 1, left: 1 }} items={[]} emptyLabel="Empty" />
    )
    expect(hostsOf('Text').some((props) => props.children === 'Empty')).toBe(true)
  })

  it('stays empty without rows or an empty label', () => {
    renderThemed(<ContextMenu isOpen anchorPosition={{ top: 1, left: 1 }} />)
    expect(hostsOf('Pressable').some((props) => props.role === 'menuitem')).toBe(false)
  })
})
