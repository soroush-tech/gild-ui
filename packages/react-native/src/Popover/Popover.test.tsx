import { createRef } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import type { PopoverActions } from '@gild-ui/shared/props/Popover'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Popover, type PopoverProps } from '.'

type Measure = (x: number, y: number, width: number, height: number) => void

/** A native view where the platform measured it in the window. */
const measured = (x: number, y: number, width: number, height: number) => ({
  measureInWindow: vi.fn((callback: Measure) => callback(x, y, width, height)),
})

// The anchor: 120 x 30, 40 from the left and 100 from the top of the window.
const anchor = measured(40, 100, 120, 30)
// The host's layer: the whole 400 x 800 window, below a status bar of 20.
const window = measured(0, 20, 400, 780)

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(
    <ThemeProvider theme={theme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )

const popover = (props: Partial<PopoverProps> = {}) => (
  <Popover
    open
    anchorEl={anchor as unknown as HTMLElement}
    data-testid="surface"
    slotProps={{ positioner: { 'data-testid': 'positioner' } }}
    {...props}
  >
    {null}
  </Popover>
)

/** The layer of the popover: the view with a ref that is laid out. */
const layer = () => hostsOf('View').findLast((props) => typeof props.ref === 'function')!

/** Lays the popover out as the platform does: the layer is measured, and the surface is `width` x `height`. */
const layOut = (width = 100, height = 50, host = window) => {
  act(() => {
    call(layer(), 'ref', host)
    call('positioner', 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } })
  })
}

describe('Popover', () => {
  it('renders nothing while closed', () => {
    renderThemed(popover({ open: false }))
    expect(() => hostProps('surface')).toThrow()
  })

  it('is hidden until it is laid out and placed', () => {
    renderThemed(popover())
    expect(painted('positioner')).toMatchObject({ position: 'absolute', opacity: 0 })
  })

  it('places the surface below the measured anchor, in the coordinates of its layer', () => {
    renderThemed(popover({ anchorOrigin: { vertical: 'bottom', horizontal: 'left' } }))
    layOut()
    // The anchor's bottom (130 in the window) is 110 in a layer 20 down.
    expect(painted('positioner')).toMatchObject({ top: 110, left: 40, transformOrigin: [0, 0, 0] })
    expect(painted('positioner')).not.toHaveProperty('opacity')
  })

  it('gives its origin in the form of the platform, with no development warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    // An origin of its own, so the binding, which warns once for each message, has not warned for it.
    renderThemed(popover({ transformOrigin: { vertical: 7, horizontal: 3 } }))
    layOut()
    expect(painted('positioner')).toMatchObject({ transformOrigin: [3, 7, 0] })
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('flips above the anchor when there is no room below', () => {
    const low = measured(40, 700, 120, 30)
    renderThemed(
      popover({
        anchorEl: () => low as unknown as HTMLElement,
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
      })
    )
    layOut(100, 100)
    // Below (730 - 20 = 710, + 100) passes the bottom margin of 780 - 16: above, 680 - 100 = 580.
    expect(painted('positioner')).toMatchObject({ top: 580 })
  })

  it('keeps the margin to the edges when neither side has room', () => {
    const edge = measured(390, 100, 10, 10)
    renderThemed(popover({ anchorEl: edge as unknown as HTMLElement }))
    layOut(100, 50)
    // 390 + 100 passes 400 - 16, and so would the flip (300 + 100): it is pushed back to 384 - 100.
    expect(painted('positioner')).toMatchObject({ left: 284 })
  })

  it('takes a point of the window for anchorPosition, and nothing for none', () => {
    renderThemed(
      <>
        {popover({ anchorReference: 'anchorPosition', anchorPosition: { top: 220, left: 30 } })}
        {popover({
          anchorReference: 'none',
          'data-testid': 'unplaced',
          slotProps: { positioner: { 'data-testid': 'free' } },
        } as Partial<PopoverProps>)}
      </>
    )
    act(() => {
      for (const props of hostsOf('View').filter((host) => typeof host.ref === 'function'))
        call(props, 'ref', window)
      call('positioner', 'onLayout', { nativeEvent: { layout: { width: 100, height: 50 } } })
      call('free', 'onLayout', { nativeEvent: { layout: { width: 100, height: 50 } } })
    })
    expect(painted('positioner')).toMatchObject({ top: 200, left: 30 })
    expect(painted('free')).not.toHaveProperty('top')
    expect(painted('free')).not.toHaveProperty('left')
    expect(painted('free')).toMatchObject({ transformOrigin: [0, 0, 0] })
  })

  it('falls back to the corner of its layer without an anchor', () => {
    renderThemed(popover({ anchorEl: null, marginThreshold: null }))
    layOut()
    expect(painted('positioner')).toMatchObject({ top: 0, left: 0 })
  })

  it('places itself again when it is laid out again, and when asked to', () => {
    const action = createRef<PopoverActions>()
    renderThemed(popover({ action }))
    layOut()
    expect(painted('positioner')).toMatchObject({ top: 80 })
    const turned = measured(0, 0, 800, 400)
    act(() => {
      call(layer(), 'ref', turned)
      call(layer(), 'onLayout')
    })
    expect(painted('positioner')).toMatchObject({ top: 100 })
    anchor.measureInWindow.mockClear()
    act(() => action.current?.updatePosition())
    expect(anchor.measureInWindow).toHaveBeenCalledOnce()
  })

  it('does not measure before it is laid out', () => {
    const action = createRef<PopoverActions>()
    anchor.measureInWindow.mockClear()
    renderThemed(popover({ action }))
    act(() => action.current?.updatePosition())
    expect(anchor.measureInWindow).not.toHaveBeenCalled()
  })

  it('closes on a press outside the surface, a transparent one by default', () => {
    const onClose = vi.fn()
    renderThemed(popover({ onClose }))
    const [backdrop] = hostsOf('Pressable').slice(-1)
    expect(painted(backdrop)).toMatchObject({ backgroundColor: 'transparent' })
    expect(backdrop['aria-hidden']).toBe(true)
    call(backdrop, 'onPress')
    expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'backdropClick')
  })

  it('dims the screens with hasBackdrop, on its layer', () => {
    renderThemed(popover({ hasBackdrop: true, layer: 'tooltip' }))
    const [backdrop] = hostsOf('Pressable').slice(-1)
    expect(painted(backdrop)).toMatchObject({ backgroundColor: darkTheme.background.backdrop })
    expect(painted(layer())).toMatchObject({
      position: 'absolute',
      zIndex: darkTheme.zOrder.tooltip,
    })
  })

  it('keeps its content mounted while closed, hidden', () => {
    renderThemed(popover({ open: false, shouldKeepMounted: true }))
    expect(hostProps('surface')).toBeDefined()
    expect(painted(layer())).toMatchObject({ display: 'none' })
  })

  it('is a raised Paper surface that takes its slots, its style, its attributes and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, slot: { opacity: 0.2 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Popover: { styleOverrides: { root: { margin: 4 }, positioner: { padding: 2 } } } }
    )
    renderThemed(
      popover({
        elevation: 2,
        style: sheet.own,
        role: 'dialog',
        'aria-label': 'Details',
        slotProps: { root: { style: sheet.slot }, positioner: { 'data-testid': 'positioner' } },
      } as Partial<PopoverProps>),
      themes.light
    )
    expect(painted('surface')).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      elevation: 2,
      opacity: 0.5,
      margin: 4,
    })
    expect(hostProps('surface')).toMatchObject({ role: 'dialog', 'aria-label': 'Details' })
    expect(painted('positioner')).toMatchObject({ padding: 2 })
  })

  // iOS draws no shadow outside a view that cuts off its content: the surface, which draws the shadow,
  // does not; a view inside it cuts the content off to its corners.
  describe('the shadow and the clip', () => {
    /** The view inside the surface that cuts its content off. */
    const clip = () => painted(hostsOf('View').findLast((props) => painted(props).overflow)!)

    it('draws the shadow on a surface that does not clip, and clips inside it to its corners', () => {
      renderThemed(popover())
      expect(painted('surface')).toMatchObject({
        shadowColor: darkTheme.shadow.color,
        elevation: 8,
      })
      expect(painted('surface').overflow).toBeUndefined()
      expect(clip()).toMatchObject({
        overflow: 'hidden',
        flexShrink: 1,
        borderRadius: painted('surface').borderRadius,
      })
    })

    it('clips to the corners a style gives the surface, the last one written', () => {
      const sheet = StyleSheet.create({
        round: { borderRadius: 12 },
        rounder: { borderRadius: 20 },
      })
      renderThemed(popover({ style: sheet.rounder, slotProps: { root: { style: sheet.round } } }))
      expect(painted('surface').borderRadius).toBe(20)
      expect(clip().borderRadius).toBe(20)
    })

    it('keeps the earlier corners when a later style gives none, or not as a number', () => {
      const sheet = StyleSheet.create({
        round: { borderRadius: 12 },
        plain: { opacity: 0.5 },
        percent: { borderRadius: '50%' },
      })
      renderThemed(popover({ style: [sheet.round, sheet.plain, sheet.percent, null] }))
      expect(clip().borderRadius).toBe(12)
    })
  })

  it('accepts the props of a document and uses none of them', () => {
    renderThemed(
      popover({
        container: null,
        disableScrollLock: true,
        disableAriaHidden: true,
        shouldAutoFocus: false,
        shouldTrapFocus: false,
        shouldEnforceFocus: false,
        shouldRestoreFocus: false,
      })
    )
    expect(hostProps('surface')).not.toHaveProperty('container')
  })
})
