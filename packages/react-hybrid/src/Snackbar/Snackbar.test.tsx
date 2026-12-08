import { act, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { StyleSheet } from '..'
import { Fade } from '../Fade'
import { Pressable } from '../Pressable'
import { ThemeProvider } from '../ThemeProvider'
import { Snackbar, useAutoHide, type SnackbarProps } from '.'

/** Renders under a theme (the dark one), which a `rerender` keeps. */
const mount = (ui: ReactNode, theme = darkTheme) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>,
  })

const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))

const ui = (props: Partial<SnackbarProps> = {}) => (
  <Snackbar
    message="Saved"
    data-testid="status"
    slotProps={{ root: { 'data-testid': 'root' }, message: { 'data-testid': 'message' } }}
    {...props}
  />
)

/** The user at it and leaving it: the pointer on the web, a finger on a phone. */
const engage = () =>
  platform.select({
    web: () => overlay.hover('status'),
    native: () => act(() => (platform.hostProps('status').onTouchStart as () => void)()),
  })()
const leave = () =>
  platform.select({
    web: () => overlay.unhover('status'),
    native: () => act(() => (platform.hostProps('status').onTouchEnd as () => void)()),
  })()

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('Snackbar', () => {
  it('renders nothing while closed, and a polite status while open', () => {
    const { rerender } = mount(ui())
    expect(screen.queryByTestId('status')).toBeNull()
    rerender(ui({ isOpen: true }))
    expect(platform.hostProps('status').role).toBe('status')
    expect(platform.hostProps('status')['aria-live']).toBe('polite')
    expect(platform.textOf('message')).toBe('Saved')
  })

  it('sits along an edge of the window, over the page, and lets a press through around it', () => {
    mount(ui({ isOpen: true, anchorOrigin: { vertical: 'top', horizontal: 'center' } }))
    expect(platform.painted('root')).toMatchObject({
      top: 24,
      justifyContent: 'center',
      zIndex: darkTheme.zOrder.snackbar,
      ...platform.select({
        web: { position: 'fixed', pointerEvents: 'none' },
        native: { position: 'absolute', pointerEvents: 'box-none' },
      }),
    })
  })

  it('stays mounted until its transition has taken it out', () => {
    const { rerender } = mount(ui({ isOpen: true }))
    tick(0)
    // A phone's stand-in view is given its node, which the transition's end needs.
    void platform.mover('status').node
    rerender(ui({ isOpen: false }))
    tick(0)
    expect(screen.queryByTestId('status')).not.toBeNull()
    tick(5000)
    expect(screen.queryByTestId('status')).toBeNull()
  })

  it('hides itself after its time, and closes itself when it is not controlled', () => {
    const onClose = vi.fn()
    mount(ui({ defaultOpen: true, autoHideDuration: 1000, onClose }))
    void platform.mover('status').node
    tick(999)
    expect(onClose).not.toHaveBeenCalled()
    tick(1)
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'timeout')
    tick(0)
    tick(5000)
    expect(screen.queryByTestId('status')).toBeNull()
  })

  it('stops its clock while the user is at it, and starts it again for half its time', () => {
    const onClose = vi.fn()
    mount(ui({ isOpen: true, autoHideDuration: 1000, onClose }))
    engage()
    tick(2000)
    expect(onClose).not.toHaveBeenCalled()
    leave()
    tick(499)
    expect(onClose).not.toHaveBeenCalled()
    tick(1)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('asks to close on Escape and on a press away, on the web; a press away does not close it', () => {
    const onClose = vi.fn()
    mount(ui({ defaultOpen: true, onClose }))
    overlay.pressOutside()
    expect(onClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    expect(screen.queryByTestId('status')).not.toBeNull()
    overlay.escape()
    expect(onClose.mock.calls.map(([, reason]) => reason)).toEqual(
      platform.select({ web: ['clickaway', 'escapeKeyDown'], native: [] })
    )
  })

  it('holds the action after the message, or what it is given in their place', () => {
    const { rerender } = mount(
      ui({
        isOpen: true,
        action: (
          <Pressable data-testid="undo" onClick={() => {}}>
            Undo
          </Pressable>
        ),
        slotProps: { action: { 'data-testid': 'action' } },
      })
    )
    expect(platform.textOf('action')).toBe('Undo')
    rerender(ui({ isOpen: true, children: <Pressable data-testid="own">Own</Pressable> }))
    expect(platform.textOf('status')).toBe('Own')
    expect(screen.queryByTestId('message')).toBeNull()
  })

  it("takes its shape, its colours, `style`, `slotProps`, a transition and the theme's defaults", () => {
    const { low } = StyleSheet.create({ low: { opacity: 0.9 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Snackbar: { defaultProps: { shape: 'pill', layer: 'modal', bg: 'paper' } } }
    )
    const { unmount } = mount(
      ui({
        isOpen: true,
        style: low,
        transition: Fade,
        textColor: 'secondary',
        ...({ 'aria-label': 'Saved' } as Partial<SnackbarProps>),
      }),
      themes.dark
    )
    expect(platform.painted('root')).toMatchObject({ opacity: 0.9, zIndex: darkTheme.zOrder.modal })
    expect(platform.painted('status')).toMatchObject({
      borderRadius: 9999,
      backgroundColor: darkTheme.background.paper.toLowerCase(),
    })
    expect(platform.hostProps('status')['aria-label']).toBe('Saved')
    unmount()
    mount(
      ui({ isOpen: true, shape: 'square', anchorOrigin: { vertical: 'bottom', horizontal: 'end' } })
    )
    expect(platform.painted('status').borderRadius).toBe(0)
    expect(platform.painted('root')).toMatchObject({ bottom: 24, justifyContent: 'flex-end' })
  })
})

describe('useAutoHide', () => {
  it('does nothing with no duration, and resumes nothing while closed', () => {
    const onHide = vi.fn()
    const { Probe, last } = probe(() => useAutoHide({ isOpen: false, onHide }))
    render(<Probe />)
    act(() => last()!.resume())
    tick(10_000)
    expect(onHide).not.toHaveBeenCalled()
  })
})
