import { act, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { ThemeProvider } from '../ThemeProvider'
import { StyleSheet } from '..'
import { Typography } from '../Typography'
import { Popover, type PopoverActions, type PopoverProps } from '.'

/** Renders under the dark theme, which a `rerender` keeps. */
const mount = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>,
  })

const surface = { width: 100, height: 50 }
const window = { top: 0, left: 0, width: 400, height: 800 }
const anchorRect = { top: 100, left: 50, width: 40, height: 20 }

const ui = (props: Partial<PopoverProps> = {}) => (
  <Popover
    open
    anchorEl={overlay.anchorAt(anchorRect) as HTMLElement}
    slotProps={{ positioner: { 'data-testid': 'positioner' } }}
    data-testid="surface"
    {...props}
  >
    <Typography>Details</Typography>
  </Popover>
)

/** Renders, then lays the surface out in the window. */
const open = (props: Partial<PopoverProps> = {}) => {
  const result = mount(ui(props))
  overlay.layOut('positioner', { surface, layer: window })
  return result
}

afterEach(() => {
  overlay.setRtl(false)
  platform.resizeWindow()
})

describe('Popover', () => {
  it('is hidden until it is placed, on a phone, which measures it first', () => {
    renderThemed(ui())
    expect(platform.painted('positioner')).toMatchObject({
      position: 'absolute',
      ...platform.select({ web: {}, native: { opacity: 0 } }),
    })
    overlay.layOut('positioner', { surface, layer: window })
    expect(platform.painted('positioner').opacity ?? 1).toBe(1)
  })

  it("places its origin on the anchor's, at the top of the start side by default", () => {
    open()
    expect(overlay.placedAt('positioner')).toEqual({
      top: 100,
      left: 50,
      transformOrigin: '0px 0px',
    })
  })

  it('places below the anchor, and flips above it where there is no room', () => {
    const anchorOrigin = { vertical: 'bottom', horizontal: 'left' } as const
    const { rerender } = open({ anchorOrigin })
    expect(overlay.placedAt('positioner')).toMatchObject({ top: 120, left: 50 })
    rerender(
      ui({ anchorOrigin, anchorEl: overlay.anchorAt({ ...anchorRect, top: 760 }) as HTMLElement })
    )
    overlay.layOut('positioner', { surface, layer: window })
    expect(overlay.placedAt('positioner')).toMatchObject({ top: 710, left: 50 })
  })

  it('places at a point of the window', () => {
    open({ anchorReference: 'anchorPosition', anchorPosition: { top: 200, left: 120 } })
    expect(overlay.placedAt('positioner')).toMatchObject({ top: 200, left: 120 })
  })

  it('places nowhere it is not told, from its transform origin', () => {
    open({ anchorReference: 'none', transformOrigin: { vertical: 'bottom', horizontal: 'right' } })
    expect(overlay.placedAt('positioner')).toEqual({ transformOrigin: '100px 50px' })
  })

  it('keeps no margin to the edges with `marginThreshold={null}`', () => {
    open({ anchorEl: overlay.anchorAt({ ...anchorRect, left: 380 }) as HTMLElement })
    expect(overlay.placedAt('positioner').left).toBe(284)
    renderThemed(
      ui({
        marginThreshold: null,
        anchorEl: overlay.anchorAt({ ...anchorRect, left: 380 }) as HTMLElement,
        slotProps: { positioner: { 'data-testid': 'free' } },
      })
    )
    overlay.layOut('free', { surface, layer: window })
    expect(overlay.placedAt('free').left).toBe(380)
  })

  it('reads its horizontal origins from the right, right to left: the placement is the mirror', () => {
    overlay.setRtl(true)
    open({ anchorEl: overlay.anchorAt({ ...anchorRect, left: 250 }) as HTMLElement })
    // The surface's start (its right edge) meets the anchor's start (its right edge, at 290).
    expect(overlay.placedAt('positioner')).toMatchObject({
      left: 190,
      transformOrigin: '100px 0px',
    })
  })

  it('is placed again on `action.updatePosition()`', () => {
    const action = createRef<PopoverActions>()
    const anchor = overlay.anchorAt(anchorRect)
    const { rerender } = open({ action, anchorEl: anchor as HTMLElement })
    rerender(ui({ action, anchorEl: overlay.anchorAt({ ...anchorRect, top: 300 }) as HTMLElement }))
    act(() => action.current!.updatePosition())
    expect(overlay.placedAt('positioner').top).toBe(300)
  })

  it('closes on Escape (the back button) and on a press outside it, as its Modal does', () => {
    const onClose = vi.fn()
    open({ onClose })
    overlay.escape()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'escapeKey')
    overlay.pressBackdrop()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'backdropClick')
  })

  it("gives the surface its elevation, `style`, `slotProps.root` and aria attributes, and takes the theme's looks", () => {
    const { wide, tall } = StyleSheet.create({ wide: { minWidth: 120 }, tall: { minHeight: 40 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Popover: { styleOverrides: { positioner: { zIndex: 3 }, root: { padding: 4 } } } }
    )
    renderThemed(
      ui({
        style: wide,
        slotProps: {
          root: { style: tall, 'data-testid': 'surface' },
          positioner: { 'data-testid': 'positioner' },
        },
        'aria-label': 'Details',
      } as Partial<PopoverProps>),
      themes.dark
    )
    expect(platform.painted('surface')).toMatchObject({ minWidth: 120, minHeight: 40, padding: 4 })
    expect(platform.painted('positioner')).toMatchObject({ zIndex: 3 })
    expect(platform.hostProps('surface')['aria-label']).toBe('Details')
  })

  it('renders nothing while closed, or keeps it mounted on the web', () => {
    const { rerender } = mount(ui({ open: false }))
    expect(screen.queryByTestId('surface')).toBeNull()
    rerender(ui({ open: false, shouldKeepMounted: true }))
    expect(screen.queryByTestId('surface') !== null).toBe(
      platform.select({ web: true, native: false })
    )
  })
})
