import { useEffect } from 'react'
import { act, render } from '@testing-library/react'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import type { TransitionProps } from '@gild-ui/react-core/utils/useTransition'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Snackbar, useAutoHide, type SnackbarProps } from '.'

const standard = darkTheme.transitions.duration.standard
// The theme on a phone is real values: `theme.space[3]` is 24 and `theme.radii.md` 8.
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) => {
  const wrap = (node: React.ReactNode) => (
    <ThemeProvider theme={theme}>
      <PortalHost>{node}</PortalHost>
    </ThemeProvider>
  )
  const result = render(wrap(ui))
  tick(0)
  return {
    rerender: (next: React.ReactNode) => {
      result.rerender(wrap(next))
      tick(0)
    },
  }
}

const view = (props: Partial<SnackbarProps> = {}) => (
  <Snackbar data-testid="snackbar" message="Saved" {...props} />
)
/** Whether the status is in the tree now: the stand-in renders a host's element with its testID. */
const isThere = () => document.querySelector('[data-testid="snackbar"]') !== null
/** Gives the transition's view its native node, which the stand-in views hold no ref for: it moves then. */
const attachTransition = () => {
  const transition = hostsOf('View').findLast(
    (props) => typeof props.ref === 'object' && props.ref !== null && 'current' in props.ref
  )!
  ;(transition.ref as { current: unknown }).current = {}
}
/** The root: the view on the snackbar's layer, rendered last. */
const root = (layer = darkTheme.zOrder.snackbar) =>
  hostsOf('View').findLast((props) => painted(props).zIndex === layer)!

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Snackbar', () => {
  describe('showing', () => {
    it('is not in the tree until it is open', () => {
      renderThemed(view())
      expect(isThere()).toBe(false)
    })

    it('shows its message as text and its action when open, announced politely', () => {
      renderThemed(view({ defaultOpen: true, action: <span data-testid="undo">Undo</span> }))
      expect(hostProps('snackbar')).toMatchObject({ role: 'status', 'aria-live': 'polite' })
      const text = hostsOf('Text').findLast((props) => props.children === 'Saved')!
      expect(painted(text)).toMatchObject({
        color: darkTheme.text.initial,
        fontSize: lengthInPoints(darkTheme.fontSizes[1]),
      })
      expect(document.querySelector('[data-testid="undo"]')).not.toBeNull()
    })

    it('draws a message that is not text as it is, and its content in place of both', () => {
      renderThemed(view({ defaultOpen: true, message: <span data-testid="own">Own</span> }))
      expect(document.querySelector('[data-testid="own"]')).not.toBeNull()
      renderThemed(
        view({
          defaultOpen: true,
          'data-testid': 'custom',
          children: <span data-testid="alert" />,
        } as Partial<SnackbarProps>)
      )
      expect(document.querySelector('[data-testid="custom"] [data-testid="alert"]')).not.toBeNull()
    })

    it('opens and closes as isOpen changes, leaving the tree once its transition is done', () => {
      const { rerender } = renderThemed(view({ isOpen: false }))
      rerender(view({ isOpen: true }))
      expect(isThere()).toBe(true)
      attachTransition()
      rerender(view({ isOpen: false }))
      expect(isThere()).toBe(true)
      tick(standard)
      expect(isThere()).toBe(false)
    })
  })

  describe('hiding by itself', () => {
    it('asks to close when the time is up, with the reason, and its owner decides', () => {
      const onClose = vi.fn()
      renderThemed(view({ isOpen: true, autoHideDuration: 1000, onClose }))
      tick(999)
      expect(onClose).not.toHaveBeenCalled()
      tick(1)
      expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'timeout')
      tick(standard)
      expect(isThere()).toBe(true)
    })

    it('closes itself when it is uncontrolled', () => {
      renderThemed(view({ defaultOpen: true, autoHideDuration: 100 }))
      attachTransition()
      tick(100)
      tick(0)
      tick(standard)
      expect(isThere()).toBe(false)
    })

    it('stops its clock while a finger is on it, and starts again for half the time', () => {
      const onClose = vi.fn()
      renderThemed(view({ isOpen: true, autoHideDuration: 1000, onClose }))
      act(() => call('snackbar', 'onTouchStart'))
      tick(5000)
      expect(onClose).not.toHaveBeenCalled()
      act(() => call('snackbar', 'onTouchEnd'))
      tick(499)
      expect(onClose).not.toHaveBeenCalled()
      tick(1)
      expect(onClose).toHaveBeenCalledOnce()
      act(() => call('snackbar', 'onTouchCancel'))
      tick(500)
      expect(onClose).toHaveBeenCalledTimes(2)
    })
  })

  describe('where it sits', () => {
    it('is a row along the bottom edge, from the start, above the screens, by default', () => {
      renderThemed(view({ defaultOpen: true }))
      expect(painted(root())).toMatchObject({
        position: 'absolute',
        flexDirection: 'row',
        pointerEvents: 'box-none',
        bottom: 24,
        left: 24,
        right: 24,
        justifyContent: 'flex-start',
      })
    })

    it.each([
      ['center', 'center'],
      ['end', 'flex-end'],
    ] as const)('goes to the top, %s, on the layer it is given', (horizontal, justify) => {
      renderThemed(
        view({ defaultOpen: true, anchorOrigin: { vertical: 'top', horizontal }, layer: 'modal' })
      )
      expect(painted(root(darkTheme.zOrder.modal))).toMatchObject({
        top: 24,
        justifyContent: justify,
      })
    })
  })

  describe('transition', () => {
    it('is moved by the transition it is given, which tells it when it is out', () => {
      function Instant({ isShown, onExited, children }: TransitionProps) {
        useEffect(() => {
          if (!isShown) onExited?.(null as unknown as HTMLElement)
        })
        return <>{children}</>
      }
      const { rerender } = renderThemed(view({ isOpen: true, transition: Instant }))
      expect(isThere()).toBe(true)
      rerender(view({ isOpen: false, transition: Instant }))
      expect(isThere()).toBe(false)
    })
  })

  describe('surface', () => {
    it('is rounded, on the modal background, with the shadow of the platform, by default', () => {
      renderThemed(view({ defaultOpen: true }))
      expect(painted('snackbar')).toMatchObject({
        flexDirection: 'row',
        minWidth: 288,
        borderRadius: 0,
        backgroundColor: darkTheme.background.modal,
        elevation: 6,
      })
    })

    it('is a pill, or square, by shape, and takes a radius, a background and a text color', () => {
      renderThemed(view({ defaultOpen: true, shape: 'pill' }))
      expect(painted('snackbar')).toMatchObject({ borderRadius: 9999 })
      renderThemed(
        view({
          defaultOpen: true,
          'data-testid': 'own',
          borderRadius: 'md',
          bg: 'paper',
          textColor: 'secondary',
        } as Partial<SnackbarProps>)
      )
      expect(painted('own')).toMatchObject({
        borderRadius: 8,
        backgroundColor: darkTheme.background.paper,
      })
      const text = hostsOf('Text').findLast((props) => props.children === 'Saved')!
      expect(painted(text)).toMatchObject({ color: darkTheme.text.secondary })
    })
  })

  describe('theme', () => {
    it('takes its defaults from the theme, an own prop winning, and styles its slots', () => {
      const sheet = StyleSheet.create({ own: { opacity: 0.5 }, content: { opacity: 0.8 } })
      const { light } = defineThemes(
        { light: darkTheme },
        {
          Snackbar: {
            defaultProps: {
              autoHideDuration: 100,
              resumeHideDuration: 10,
              anchorOrigin: { vertical: 'top', horizontal: 'center' },
              layer: 'modal',
              shape: 'square',
              bg: 'paper',
              textColor: 'secondary',
            },
            styleOverrides: { message: { margin: 1 }, action: { margin: 2 } },
          },
        }
      )
      const onClose = vi.fn()
      renderThemed(
        view({
          isOpen: true,
          onClose,
          bg: 'default',
          style: sheet.own,
          action: 'Undo',
          slotProps: {
            content: { style: sheet.content },
            message: { 'data-testid': 'message' },
            action: { 'data-testid': 'action' },
          },
        } as Partial<SnackbarProps>),
        light
      )
      expect(painted(root(darkTheme.zOrder.modal))).toMatchObject({
        top: 24,
        justifyContent: 'center',
        opacity: 0.5,
      })
      expect(painted('snackbar')).toMatchObject({
        backgroundColor: darkTheme.background.default,
        opacity: 0.8,
      })
      expect(painted('message')).toMatchObject({ margin: 1 })
      expect(painted('action')).toMatchObject({ margin: 2 })
      act(() => call('snackbar', 'onTouchStart'))
      act(() => call('snackbar', 'onTouchEnd'))
      tick(10)
      expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'timeout')
    })
  })

  it('exports the web clock', () => {
    expect(useAutoHide).toEqual(expect.any(Function))
  })
})
