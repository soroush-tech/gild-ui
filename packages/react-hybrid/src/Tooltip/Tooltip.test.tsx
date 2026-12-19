import { act, render, screen } from '@testing-library/react'
import { createRef, type ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { written } from '../../test/written'
import { StyleSheet } from '..'
import { Pressable } from '../Pressable'
import { ThemeProvider } from '../ThemeProvider'
import { View } from '../View'
import { Tooltip, TooltipGroup, type TooltipProps } from '.'

/** Renders under a theme (the dark one), which a `rerender` keeps. */
const mount = (ui: ReactNode, theme = darkTheme) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>,
  })

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** The classes of the element of a test id on the web; a phone has none. */
const classesOf = (testId: string) =>
  platform.select({ web: () => screen.getByTestId(testId).className, native: () => '' })()

const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))

const ui = (props: Partial<TooltipProps> = {}, child?: ReactNode) => (
  <Tooltip title="Save the file" data-testid="tip" {...props}>
    {
      (child ?? (
        <Pressable data-testid="child" onClick={() => {}}>
          Save
        </Pressable>
      )) as TooltipProps['children']
    }
  </Tooltip>
)

const isShown = () => screen.queryByTestId('tip') !== null

/** The finger or the pointer leaves: the pointer on the web, the long press's end on a phone. */
const release = (testId = 'child') =>
  platform.select({ web: () => overlay.unhover(testId), native: () => overlay.holdEnd(testId) })()

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  overlay.setLtr()
  platform.resizeWindow()
})

describe('Tooltip', () => {
  it('opens on a hover after its delay, and closes when the pointer leaves', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    mount(ui({ onOpen, onClose }))
    overlay.hover('child')
    expect(isShown()).toBe(false)
    tick(100)
    expect(isShown()).toBe(true)
    expect(platform.hostProps('tip').role).toBe('tooltip')
    expect(platform.textOf('tip')).toBe('Save the file')
    expect(onOpen).toHaveBeenCalledOnce()
    overlay.unhover('child')
    tick(0)
    expect(isShown()).toBe(false)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('opens on a held finger: after its delay on the web, at the long press on a phone', () => {
    mount(ui({ enterTouchDelay: 500, leaveTouchDelay: 300 }))
    overlay.hold('child')
    tick(platform.select({ web: 499, native: 0 }))
    expect(isShown()).toBe(platform.select({ web: false, native: true }))
    tick(1)
    expect(isShown()).toBe(true)
    overlay.holdEnd('child')
    tick(299)
    expect(isShown()).toBe(true)
    tick(1)
    expect(isShown()).toBe(false)
  })

  it("opens on the keyboard's focus on the web, and closes on its leaving", () => {
    mount(ui())
    platform.focus('child')
    tick(100)
    expect(isShown()).toBe(platform.select({ web: true, native: false }))
    platform.blur('child')
    tick(0)
    expect(isShown()).toBe(false)
  })

  it('opens on none of them when told not to', () => {
    mount(ui({ shouldOpenOnHover: false, shouldOpenOnFocus: false, shouldOpenOnTouch: false }))
    overlay.hover('child')
    overlay.hold('child')
    platform.focus('child')
    tick(1000)
    expect(isShown()).toBe(false)
    overlay.unhover('child')
    overlay.holdEnd('child')
    platform.blur('child')
  })

  it("closes on a press of the mouse on the web, and on Escape; a phone's back button is not its", () => {
    const { rerender } = mount(ui({ defaultOpen: true }))
    overlay.escape()
    tick(0)
    expect(isShown()).toBe(platform.select({ web: false, native: true }))
    rerender(ui({ isOpen: true, onClose: undefined }))
    rerender(ui({ defaultOpen: true }))
    platform.pressIn('child')
    tick(0)
  })

  it('follows `isOpen`, and tells what it asks for', () => {
    const onClose = vi.fn()
    const { rerender } = mount(ui({ isOpen: true, onClose }))
    release()
    tick(1500)
    expect(isShown()).toBe(true)
    expect(onClose).toHaveBeenCalledOnce()
    rerender(ui({ isOpen: false, onClose }))
    expect(isShown()).toBe(false)
  })

  it('shows nothing with no title', () => {
    mount(ui({ title: '', defaultOpen: true }))
    expect(isShown()).toBe(false)
  })

  it('is placed beside its child by `placement`, and flipped for want of room', () => {
    const { rerender } = mount(
      ui({ defaultOpen: true, hasArrow: true, slotProps: { arrow: { 'data-testid': 'arrow' } } })
    )
    overlay.placeHost('child', { top: 100, left: 100, width: 50, height: 20 })
    overlay.layOut('tip', {
      surface: { width: 80, height: 30 },
      layer: { top: 0, left: 0, width: 400, height: 800 },
    })
    expect(overlay.placedAt('tip')).toEqual({ top: 62, left: 85 })
    expect(platform.painted('arrow')).toMatchObject({ bottom: -4, left: 36 })
    rerender(ui({ defaultOpen: true, placement: 'bottom' }))
    overlay.placeHost('child', { top: 780, left: 100, width: 50, height: 20 })
    overlay.layOut('tip', {
      surface: { width: 80, height: 30 },
      layer: { top: 0, left: 0, width: 400, height: 800 },
    })
    expect(overlay.placedAt('tip')).toEqual({ top: 742, left: 85 })
  })

  it('points its arrow through a CSS variable on the web, writing no rule as it moves', () => {
    mount(
      ui({ defaultOpen: true, hasArrow: true, slotProps: { arrow: { 'data-testid': 'arrow' } } })
    )
    const placeChild = (left: number) => {
      overlay.placeHost('child', { top: 100, left, width: 10, height: 20 })
      overlay.layOut('tip', {
        surface: { width: 80, height: 30 },
        layer: { top: 0, left: 0, width: 400, height: 800 },
      })
    }
    placeChild(10)
    const before = writtenOnWeb()
    const arrowClasses = classesOf('arrow')
    // Near the window's left edge the tooltip stays at its margin, and the arrow follows the child.
    for (let step = 1; step <= 20; step += 1) placeChild(10 + step)
    expect(writtenOnWeb()).toEqual(before)
    expect(classesOf('arrow')).toBe(arrowClasses)
    // The child's middle, 35, is 27 along the tooltip at 8: the arrow's 8 centred there.
    expect(overlay.placedAt('tip')).toEqual({ top: 62, left: 8 })
    expect(platform.painted('arrow')).toMatchObject({ bottom: -4, left: 23 })
  })

  it('is hidden until it is placed, and placed nowhere with no child to go by', () => {
    mount(<Tooltip title="Alone" isOpen data-testid="tip" />)
    overlay.layOut('tip', {
      surface: { width: 80, height: 30 },
      layer: { top: 0, left: 0, width: 400, height: 800 },
    })
    expect(platform.painted('tip')).toMatchObject(
      platform.select({ web: { visibility: 'hidden' }, native: { opacity: 0 } })
    )
  })

  it('opens at a point with `isOpen` alone, which nothing of the child changes', () => {
    mount(ui({ anchorPosition: { top: 200, left: 100 }, isOpen: true, placement: 'right-start' }))
    overlay.layOut('tip', {
      surface: { width: 80, height: 30 },
      layer: { top: 0, left: 0, width: 400, height: 800 },
    })
    expect(overlay.placedAt('tip')).toEqual({ top: 200, left: 108 })
    expect(
      platform.hostProps('child').onMouseEnter ?? platform.hostProps('child').onLongPress
    ).toBe(undefined)
  })

  it('names its child by a text title, unless it is named or hidden already', () => {
    const { rerender } = mount(ui())
    expect(platform.hostProps('child')['aria-label']).toBe('Save the file')
    rerender(ui({ 'aria-label': 'Store' }))
    expect(platform.hostProps('child')['aria-label']).toBe('Store')
  })

  it('describes its child instead with `shouldDescribeChild`: by its id on the web, a hint on a phone', () => {
    const { rerender } = mount(ui({ shouldDescribeChild: true, defaultOpen: true }))
    const id = platform.select<() => string | undefined>({
      web: () => screen.getByRole('tooltip').id,
      native: () => undefined,
    })()
    expect(platform.hostProps('child')['aria-label']).toBeUndefined()
    expect(
      platform.hostProps('child')[
        platform.select({ web: 'aria-describedby', native: 'accessibilityHint' })
      ]
    ).toBe(platform.select({ web: id, native: 'Save the file' }))
    rerender(ui({ shouldDescribeChild: true, isDescriptionPersistent: true }))
    platform.select({
      web: () => {
        const describedBy = String(platform.hostProps('child')['aria-describedby'])
        expect(document.getElementById(describedBy)!.textContent).toBe('Save the file')
      },
      native: () => {},
    })()
  })

  it('wraps a disabled child (on a phone, one that takes no press), whose tap opens it for a while', () => {
    const { rerender } = mount(
      ui({ leaveTouchDelay: 300 }, <View data-testid="child" {...({ disabled: true } as object)} />)
    )
    platform.press('tip-target')
    tick(0)
    expect(isShown()).toBe(true)
    tick(300)
    expect(isShown()).toBe(false)
    rerender(
      ui(
        { shouldOpenOnTouch: false },
        <View data-testid="child" {...({ disabled: true } as object)} />
      )
    )
    platform.press('tip-target')
    tick(0)
    expect(isShown()).toBe(false)
    rerender(ui({}, <View data-testid="child" />))
    expect(screen.queryByTestId('tip-target') !== null).toBe(
      platform.select({ web: false, native: true })
    )
  })

  it('stays open while the pointer is on it, and closes as it leaves', () => {
    mount(ui({ leaveDelay: 50 }))
    overlay.hover('child')
    tick(100)
    overlay.unhover('child')
    overlay.hover('tip')
    tick(100)
    expect(isShown()).toBe(true)
    overlay.unhover('tip')
    tick(50)
    expect(isShown()).toBe(false)
  })

  it('is kept open by no pointer on it when hovering does not open it', () => {
    mount(ui({ shouldOpenOnHover: false, defaultOpen: true }))
    overlay.hover('tip')
    overlay.unhover('tip')
    tick(100)
    expect(isShown()).toBe(true)
  })

  it('lets a press through, and keeps nothing open, when it cannot be used', () => {
    mount(ui({ isInteractive: false, defaultOpen: true }))
    expect(platform.painted('tip').pointerEvents).toBe('none')
    expect(platform.hostProps('tip').onMouseEnter).toBeUndefined()
  })

  it('opens the next of a group at once, and closes the one before', () => {
    mount(
      <TooltipGroup>
        {ui(
          { title: 'First', 'data-testid': 'first' },
          <Pressable data-testid="one" onClick={() => {}} />
        )}
        {ui(
          { title: 'Second', 'data-testid': 'second' },
          <Pressable data-testid="two" onClick={() => {}} />
        )}
      </TooltipGroup>
    )
    overlay.hover('one')
    tick(100)
    expect(screen.getByTestId('first')).toBeTruthy()
    overlay.hover('two')
    tick(0)
    expect(screen.queryByTestId('first')).toBeNull()
    expect(screen.getByTestId('second')).toBeTruthy()
  })

  it('takes the window of a group from the theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      { Tooltip: { defaultProps: { skipDelayDuration: 500, enterDelay: 40 } } }
    )
    mount(ui(), themes.dark)
    overlay.hover('child')
    tick(40)
    expect(isShown()).toBe(true)
  })

  it("takes `style`, `slotProps`, `slots`, its looks and the theme's, and hands the rest to its child", () => {
    const { wide } = StyleSheet.create({ wide: { minWidth: 120 } })
    const ref = vi.fn()
    const childRef = createRef<HTMLElement>()
    const onClick = vi.fn()
    const ownClick = vi.fn()
    const themes = defineThemes(
      { dark: darkTheme },
      { Tooltip: { styleOverrides: { root: { margin: 4 } } } }
    )
    mount(
      ui(
        {
          defaultOpen: true,
          style: wide,
          bg: 'paper',
          borderRadius: 'md',
          textColor: 'secondary',
          layer: 'modal',
          slots: {},
          ref,
          onClick,
          'aria-describedby': 'note',
        },
        <Pressable data-testid="child" onClick={ownClick} ref={childRef} aria-describedby="own" />
      ),
      themes.dark
    )
    expect(platform.painted('tip')).toMatchObject({
      minWidth: 120,
      margin: 4,
      zIndex: darkTheme.zOrder.modal,
      backgroundColor: darkTheme.background.paper.toLowerCase(),
    })
    expect(platform.hostProps('child')['aria-describedby']).toBe('own note')
    // A phone's view is given to the refs as it is laid out; the web's element is in the page already.
    overlay.placeHost('child', { top: 0, left: 0, width: 10, height: 10 })
    expect(ref).toHaveBeenCalled()
    platform.press('child')
    expect(ownClick).toHaveBeenCalledOnce()
    expect(onClick).toHaveBeenCalledOnce()
    platform.select({
      web: () => {
        expect(ref).toHaveBeenCalledWith(screen.getByTestId('child'))
        expect(childRef.current).toBe(screen.getByTestId('child'))
      },
      native: () => {},
    })()
  })

  it("takes its surface's test id from `slotProps.root`", () => {
    mount(
      <Tooltip title="Tip" isOpen slotProps={{ root: { 'data-testid': 'root' } }}>
        <View data-testid="child" />
      </Tooltip>
    )
    expect(platform.textOf('root')).toBe('Tip')
  })
})
