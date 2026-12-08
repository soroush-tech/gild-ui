import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '../../../test/overlay'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { Button } from '../../Button'
import { MenuItem } from '../../MenuItem'
import { ThemeProvider } from '../../ThemeProvider'
import { View } from '../../View'
import { ContextMenu, type ContextMenuProps } from '..'

/** Renders under the dark theme, which a `rerender` keeps. */
const mount = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>,
  })

const window = { top: 0, left: 0, width: 400, height: 800 }
const surface = { width: 160, height: 100 }

const slotProps = {
  root: { 'data-testid': 'root' },
  paper: { 'data-testid': 'paper' },
  list: { 'data-testid': 'list' },
}

const ui = (props: Partial<ContextMenuProps> = {}) => (
  <ContextMenu target={<View data-testid="target" />} slotProps={slotProps} {...props}>
    <MenuItem value="cut" data-testid="cut">
      Cut
    </MenuItem>
    <MenuItem value="copy" data-testid="copy">
      Copy
    </MenuItem>
  </ContextMenu>
)

/** The test id of the element the keyboard's focus is on: none on a phone. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })

describe('ContextMenu', () => {
  it('opens where its target was asked for it: a right click, a long press', () => {
    renderThemed(ui())
    expect(screen.queryByTestId('list')).toBeNull()
    overlay.contextPress('target', { top: 200, left: 120 })
    overlay.layOut('paper', { surface, layer: window })
    expect(overlay.placedAt('paper')).toMatchObject({ top: 200, left: 120 })
    expect(platform.hostProps('list').role).toBe('menu')
    expect(focused()).toBe(onWeb('cut'))
  })

  it('opens above the point for want of room below it', () => {
    renderThemed(ui())
    overlay.contextPress('target', { top: 750, left: 120 })
    overlay.layOut('paper', { surface, layer: window })
    expect(overlay.placedAt('paper')).toMatchObject({ top: 650, left: 120 })
  })

  it('runs the target own handler first, and holds the browser own menu back', () => {
    const onContextMenu = vi.fn()
    const onLongPress = vi.fn()
    renderThemed(
      ui({
        target: <View data-testid="target" {...({ onContextMenu, onLongPress } as object)} />,
      })
    )
    overlay.contextPress('target', { top: 200, left: 120 })
    expect(platform.select({ web: onContextMenu, native: onLongPress })).toHaveBeenCalledOnce()
    expect(screen.getByTestId('list')).toBeTruthy()
  })

  it('closes on a chosen row, Escape (the back button) and the focus leaving (a press beside it), giving the focus back', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    renderThemed(
      <>
        <Button data-testid="before">Before</Button>
        {ui({ onClose, onSelect })}
      </>
    )
    platform.focus('before')
    overlay.contextPress('target', { top: 200, left: 120 })
    platform.press('copy')
    expect(onSelect).toHaveBeenCalledWith('copy')
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'select')
    expect(focused()).toBe(onWeb('before'))
    overlay.contextPress('target', { top: 200, left: 120 })
    overlay.escape()
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'escapeKey')
    expect(focused()).toBe(onWeb('before'))
    overlay.contextPress('target', { top: 200, left: 120 })
    platform.select({
      web: () => fireEvent.blur(screen.getByTestId('cut'), { relatedTarget: document.body }),
      native: () => overlay.pressBackdrop(),
    })()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'blur')
    expect(screen.queryByTestId('list')).toBeNull()
  })

  it('closes once, with its first reason, as the focus goes back to an element outside it', () => {
    const onClose = vi.fn()
    renderThemed(
      <>
        <Button data-testid="before">Before</Button>
        {ui({ onClose })}
      </>
    )
    platform.focus('before')
    overlay.contextPress('target', { top: 200, left: 120 })
    platform.press('copy')
    expect(onClose).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'select')
    overlay.contextPress('target', { top: 200, left: 120 })
    overlay.escape()
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'escapeKey')
    expect(focused()).toBe(onWeb('before'))
  })

  it('is opened by the app at `anchorPosition`, and a press of the target is the app own then', () => {
    const onClose = vi.fn()
    const { rerender } = mount(<>{ui({ isOpen: false, onClose })}</>)
    overlay.contextPress('target', { top: 200, left: 120 })
    expect(screen.queryByTestId('list')).toBeNull()
    rerender(<>{ui({ isOpen: true, onClose })}</>)
    expect(screen.queryByTestId('list')).toBeNull()
    rerender(<>{ui({ isOpen: true, anchorPosition: { top: 300, left: 40 }, onClose })}</>)
    overlay.layOut('paper', { surface, layer: window })
    expect(overlay.placedAt('paper')).toMatchObject({ top: 300, left: 40 })
    overlay.escape()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'escapeKey')
    expect(screen.getByTestId('list')).toBeTruthy()
  })

  it('needs no target when the app opens it, names its list and takes its id and theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        ContextMenu: {
          defaultProps: { elevation: 2, layer: 'tooltip', marginThreshold: 1, size: 'sm' } as const,
          styleOverrides: { paper: { marginLeft: 5 }, list: { paddingBottom: 7 } },
        },
      }
    )
    renderThemed(
      <ContextMenu
        isOpen
        anchorPosition={{ top: 10, left: 10 }}
        slotProps={slotProps}
        aria-label="Actions"
        id="actions"
        items={[{ value: 'cut', label: 'Cut' }]}
      />,
      themes.dark
    )
    expect(platform.hostProps('list')).toMatchObject({ id: 'actions', 'aria-label': 'Actions' })
    expect(platform.painted('paper')).toMatchObject({
      marginLeft: 5,
      zIndex: darkTheme.zOrder.tooltip,
    })
    expect(platform.painted('list')).toMatchObject({ paddingBottom: 7 })
  })

  it('shows `emptyLabel` with no rows, and nothing with none', () => {
    const { rerender } = mount(
      <ContextMenu
        isOpen
        anchorPosition={{ top: 10, left: 10 }}
        slotProps={slotProps}
        emptyLabel="Nothing"
      />
    )
    expect(platform.textOf('list')).toBe('Nothing')
    rerender(<ContextMenu isOpen anchorPosition={{ top: 10, left: 10 }} slotProps={slotProps} />)
    expect(platform.textOf('list')).toBe('')
  })
})

describe('ContextMenu on the web', () => {
  it('opens at the focused element by the context-menu key or Shift+F10, after the target own handler', () => {
    const onKeyDown = vi.fn()
    renderThemed(ui({ target: <View data-testid="target" onKeyDown={onKeyDown} /> }))
    platform.keyDown('target', 'a')
    expect(screen.queryByTestId('list')).toBeNull()
    overlay.placeHost('target', { top: 100, left: 30, width: 50, height: 20 })
    platform.select({
      web: () => fireEvent.keyDown(screen.getByTestId('target'), { key: 'F10', shiftKey: true }),
      native: () => {},
    })()
    expect(onKeyDown).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
    expect(screen.queryByTestId('list') !== null).toBe(
      platform.select({ web: true, native: false })
    )
  })

  it('tells `onKeyDown` of the keys of its list, after Escape', () => {
    const onKeyDown = vi.fn()
    renderThemed(ui({ isOpen: true, anchorPosition: { top: 10, left: 10 }, onKeyDown }))
    platform.keyDown('cut', 'ArrowRight')
    expect(onKeyDown).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })
})
