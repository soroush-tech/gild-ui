import { createRef, type ReactNode } from 'react'
import { View } from 'react-native'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { call, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { Tooltip, TooltipGroup, type TooltipProps } from '.'

type Measure = (x: number, y: number, width: number, height: number) => void

/** A native view where the platform measured it in the window. */
const measured = (x: number, y: number, width: number, height: number) => ({
  measureInWindow: vi.fn((callback: Measure) => callback(x, y, width, height)),
})

// The child: 100 x 40, at (150, 400) in the window. The host's layer: the whole 400 x 800 window.
const child = measured(150, 400, 100, 40)
const window = measured(0, 0, 400, 800)

const renderThemed = (ui: ReactNode, theme = darkTheme) =>
  render(
    <ThemeProvider theme={theme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )

const tooltip = (props: Partial<TooltipProps> = {}, content = <View testID="child" />) => (
  <Tooltip title="Hint" data-testid="tip" {...props}>
    {content}
  </Tooltip>
)

/** The target round the child: the last Pressable with a measured ref. */
const target = () =>
  hostsOf('Pressable').findLast((props) => 'delayLongPress' in props || props.accessible === false)!
const shown = () => (document.querySelector('[data-testid="tip"]') ? hostProps('tip') : undefined)
/** Lays the tooltip out as the platform does: the child and the layer measured, the surface `w` x `h`. */
const layOut = (width = 60, height = 20) =>
  act(() => {
    call(target(), 'ref', child)
    const layer = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    call(layer, 'ref', window)
    call('tip', 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } })
  })
const press = (name: string, props = target()) => act(() => call(props, name, { type: name }))

describe('Tooltip', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('opens on a long press of its child, and closes a while after the finger lifts', () => {
    renderThemed(tooltip({ leaveTouchDelay: 500 }))
    expect(shown()).toBeUndefined()
    expect(target().delayLongPress).toBe(700)
    press('onPressIn')
    press('onLongPress')
    act(() => vi.advanceTimersByTime(0))
    expect(shown()).toMatchObject({ role: 'tooltip' })
    press('onPressOut')
    act(() => vi.advanceTimersByTime(499))
    expect(shown()).toBeDefined()
    act(() => vi.advanceTimersByTime(1))
    expect(shown()).toBeUndefined()
  })

  it('opens on a press of a child that takes none, and closes by itself', () => {
    renderThemed(tooltip())
    press('onPressIn')
    press('onPressOut')
    press('onPress')
    act(() => vi.advanceTimersByTime(0))
    expect(shown()).toBeDefined()
    act(() => vi.advanceTimersByTime(1500))
    expect(shown()).toBeUndefined()
  })

  it('is hidden until laid out, then placed above its child, a gap away', () => {
    renderThemed(tooltip({ defaultOpen: true }))
    expect(painted('tip')).toMatchObject({ opacity: 0 })
    layOut()
    // Centred over the child (150 + 50 - 30), its gap of 8 above it (400 - 8 - 20).
    expect(painted('tip')).toMatchObject({ top: 372, left: 170 })
    expect(painted('tip')).not.toHaveProperty('opacity')
  })

  it('flips below its child where there is no room above, and draws an arrow towards it', () => {
    const high = measured(150, 10, 100, 40)
    renderThemed(
      tooltip({
        defaultOpen: true,
        hasArrow: true,
        slotProps: { arrow: { 'data-testid': 'arrow' } },
      })
    )
    act(() => call(target(), 'ref', high))
    const layer = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    act(() => {
      call(layer, 'ref', window)
      call('tip', 'onLayout', { nativeEvent: { layout: { width: 60, height: 20 } } })
    })
    expect(painted('tip')).toMatchObject({ top: 58 })
    expect(painted('arrow')).toMatchObject({
      top: -4,
      left: 26,
      backgroundColor: darkTheme.background.modal,
      transform: 'rotate(45deg)',
    })
    expect(hostProps('arrow')['aria-hidden']).toBe(true)
  })

  it('places itself again as its layer is laid out again', () => {
    renderThemed(tooltip({ defaultOpen: true }))
    layOut()
    const layer = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    child.measureInWindow.mockClear()
    act(() => call(layer, 'onLayout'))
    expect(child.measureInWindow).toHaveBeenCalledOnce()
  })

  it('closes on a press of it', () => {
    renderThemed(tooltip({ defaultOpen: true }))
    act(() => call('tip', 'onPress', { type: 'press' }))
    act(() => vi.advanceTimersByTime(0))
    expect(shown()).toBeUndefined()
  })

  it('takes the long press of a child that takes presses, after the child s own', () => {
    const onLongPress = vi.fn()
    const onPress = vi.fn()
    renderThemed(tooltip({}, <View testID="child" {...({ onPress, onLongPress } as object)} />))
    const own = hostProps('child')
    expect(own.delayLongPress).toBe(700)
    expect(target()).toMatchObject({ accessible: false, disabled: true })
    act(() => {
      call(own, 'onPressIn', {})
      call(own, 'onLongPress', {})
    })
    act(() => vi.advanceTimersByTime(0))
    expect(onLongPress).toHaveBeenCalledOnce()
    expect(shown()).toBeDefined()
    act(() => call(hostProps('child'), 'onPressOut', {}))
    act(() => vi.advanceTimersByTime(1500))
    expect(shown()).toBeUndefined()
  })

  it('takes the presses itself for a disabled child that would take them', () => {
    renderThemed(
      tooltip({}, <View testID="child" {...({ onPress: vi.fn(), disabled: true } as object)} />)
    )
    expect(hostProps('child')).not.toHaveProperty('onLongPress')
    expect(target()).toHaveProperty('onLongPress')
  })

  it('names the child it is pressed through by a title that is text, or describes it', () => {
    const named = renderThemed(tooltip())
    expect(target()['aria-label']).toBe('Hint')
    named.unmount()
    renderThemed(tooltip({ shouldDescribeChild: true }))
    expect(target().accessibilityHint).toBe('Hint')
  })

  it('names a child that takes presses itself, unless it has a name or is hidden', () => {
    const own = <View testID="child" {...({ onPress: vi.fn() } as object)} />
    const first = renderThemed(tooltip({}, own))
    expect(hostProps('child')['aria-label']).toBe('Hint')
    first.unmount()
    const second = renderThemed(
      tooltip({}, <View testID="child" aria-label="Own" {...({ onPress: vi.fn() } as object)} />)
    )
    expect(hostProps('child')['aria-label']).toBe('Own')
    second.unmount()
    renderThemed(
      tooltip({}, <View testID="child" aria-hidden {...({ onPress: vi.fn() } as object)} />)
    )
    expect(hostProps('child')).not.toHaveProperty('aria-label')
  })

  it('draws a title that is not text as it is, and nothing for no title', () => {
    const node = renderThemed(tooltip({ defaultOpen: true, title: <View testID="node" /> }))
    expect(hostProps('node')).toBeDefined()
    expect(target()).not.toHaveProperty('aria-label')
    node.unmount()
    renderThemed(tooltip({ defaultOpen: true, title: '' }))
    expect(shown()).toBeUndefined()
  })

  it('is its owner s with isOpen, at a point, asking and not moving itself', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const { rerender } = renderThemed(tooltip({ isOpen: false, onOpen, onClose }))
    press('onLongPress')
    act(() => vi.advanceTimersByTime(0))
    expect(onOpen).toHaveBeenCalledOnce()
    expect(shown()).toBeUndefined()
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>
          {tooltip({ isOpen: true, anchorPosition: { top: 300, left: 100 }, onClose })}
        </PortalHost>
      </ThemeProvider>
    )
    expect(target()).toMatchObject({ disabled: true })
    const layer = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    act(() => {
      call(layer, 'ref', window)
      call('tip', 'onLayout', { nativeEvent: { layout: { width: 60, height: 20 } } })
    })
    expect(painted('tip')).toMatchObject({ top: 272, left: 70 })
    act(() => call('tip', 'onPress', {}))
    act(() => vi.advanceTimersByTime(0))
    expect(onClose).toHaveBeenCalledOnce()
    expect(shown()).toBeDefined()
  })

  it('needs no child at a point, and takes the test id of its root slot', () => {
    renderThemed(
      <Tooltip
        title="Here"
        isOpen
        anchorPosition={{ top: 100, left: 100 }}
        slotProps={{ root: { 'data-testid': 'slot' } }}
      />
    )
    expect(hostProps('slot').role).toBe('tooltip')
  })

  it('is not opened by touch when it is not to be', () => {
    renderThemed(tooltip({ shouldOpenOnTouch: false }))
    expect(target()).toMatchObject({ accessible: false, disabled: true })
  })

  it('takes its look from its props, its slots and the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Tooltip: { defaultProps: { bg: 'paper', textColor: 'secondary', layer: 'modal' } } }
    )
    renderThemed(tooltip({ defaultOpen: true, borderRadius: 'md' }), themes.light)
    expect(painted('tip')).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      borderRadius: 8,
    })
    const text = hostsOf('Text').findLast((props) => props.children === 'Hint')!
    expect(painted(text)).toMatchObject({ color: darkTheme.text.secondary })
    const layer = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    expect(painted(layer)).toMatchObject({ zIndex: darkTheme.zOrder.modal })
  })

  it('gives its ref the view round its child', () => {
    const object = createRef<HTMLElement>()
    const first = renderThemed(tooltip({ ref: object }))
    act(() => call(target(), 'ref', child))
    expect(object.current).toBe(child)
    first.unmount()
    const callback = vi.fn()
    renderThemed(tooltip({ ref: callback }))
    act(() => call(target(), 'ref', child))
    expect(callback).toHaveBeenCalledWith(child)
  })

  it('accepts the props of a pointer and a keyboard, and uses none of them', () => {
    renderThemed(
      tooltip({
        enterDelay: 1,
        leaveDelay: 1,
        isDescriptionPersistent: true,
        isInteractive: false,
        shouldOpenOnHover: false,
        shouldOpenOnFocus: false,
        slots: {},
      })
    )
    expect(target()).not.toHaveProperty('enterDelay')
  })
})

describe('TooltipGroup', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const targets = () =>
    hostsOf('Pressable')
      .filter((props) => 'delayLongPress' in props)
      .slice(-2)

  it('closes the open tooltip as the next one opens', () => {
    renderThemed(
      <TooltipGroup>
        {tooltip({ 'data-testid': 'one' })}
        {tooltip({ 'data-testid': 'two' })}
      </TooltipGroup>
    )
    const [first, second] = targets()
    act(() => call(first, 'onLongPress', {}))
    act(() => vi.advanceTimersByTime(0))
    expect(hostProps('one')).toBeDefined()
    act(() => call(second, 'onLongPress', {}))
    act(() => vi.advanceTimersByTime(0))
    expect(hostProps('two')).toBeDefined()
    expect(
      hostsOf('Pressable')
        .filter((props) => props.role === 'tooltip')
        .at(-1)?.testID
    ).toBe('two')
  })

  it('makes a group of every tooltip under a theme with a window', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Tooltip: { defaultProps: { skipDelayDuration: 500 } } }
    )
    renderThemed(
      <>
        {tooltip({ 'data-testid': 'one' })}
        {tooltip({ 'data-testid': 'two' })}
      </>,
      themes.light
    )
    const [first] = targets()
    act(() => call(first, 'onLongPress', {}))
    act(() => vi.advanceTimersByTime(0))
    expect(hostProps('one')).toBeDefined()
  })

  it('takes its window', () => {
    renderThemed(<TooltipGroup skipDelayDuration={10}>{tooltip()}</TooltipGroup>)
    expect(target()).toBeDefined()
  })
})
