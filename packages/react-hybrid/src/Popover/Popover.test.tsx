import { act, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '#root/test/overlay'
import { platform } from '#root/test/platform'
import { hostsOf, painted } from '#react-native-stand-in'
import { renderThemed } from '#root/test/render'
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
  overlay.setLtr()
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
    overlay.setRtl()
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

  // iOS draws no shadow outside a view that cuts off its content: a phone's surface draws the shadow and
  // does not clip, and a view inside it cuts the content off to its corners. The web's surface scrolls
  // its content itself, with nothing inside it.
  describe('the shadow and the clip', () => {
    /** A phone's view inside the surface, which cuts the content off. */
    const clip = () => painted(hostsOf('View').findLast((props) => painted(props).overflow)!)

    it("clips inside a phone's surface, to a Paper's corners, and inside no web surface", () => {
      open()
      expect(platform.painted('surface').overflow).toBe(
        platform.select({ web: 'hidden auto', native: undefined })
      )
      platform.select({
        web: () =>
          expect(screen.getByTestId('surface').firstElementChild?.textContent).toBe('Details'),
        native: () => {
          expect(platform.painted('surface').elevation).toBe(8)
          expect(clip()).toMatchObject({
            overflow: 'hidden',
            flexShrink: 1,
            borderRadius: platform.painted('surface').borderRadius,
          })
        },
      })()
    })

    it('clips to the corners a style gives the surface, the last number written', () => {
      const sheet = StyleSheet.create({
        round: { borderRadius: 12 },
        rounder: { borderRadius: 20 },
        plain: { opacity: 0.5 },
        percent: { borderRadius: '50%' },
      })
      open({
        style: [sheet.rounder, sheet.plain, sheet.percent, null],
        slotProps: { root: { style: sheet.round }, positioner: { 'data-testid': 'positioner' } },
      })
      expect(platform.painted('surface').borderRadius).toBe('50%')
      // A percentage is no number of points to cut off to: the last number written is taken.
      platform.select({
        web: () => {},
        native: () => expect(clip().borderRadius).toBe(20),
      })()
    })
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
