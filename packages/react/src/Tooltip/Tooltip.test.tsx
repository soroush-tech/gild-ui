import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Tooltip, type TooltipProps } from './Tooltip'
import { themeWith } from '../utils/test/themeWith'
import { lastColor, overrides } from '../utils/test/overrides'

const withTheme = (theme: Theme) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>
  }

const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const button = () => screen.getByRole('button', { hidden: true })
const tooltip = () => screen.getByRole('tooltip')
// What a browser says of a focus: by the keyboard (`:focus-visible`), or by the pointer.
const stubFocusVisible = (isVisible: boolean) => {
  const matches = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selector: string
  ) {
    return selector === ':focus-visible' ? isVisible : matches.call(this, selector)
  })
}
const noTooltip = () => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

const view = (props: Partial<TooltipProps> = {}) => (
  <Tooltip title="Save" {...props}>
    <button type="button">Icon</button>
  </Tooltip>
)

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Tooltip', () => {
  describe('on hover', () => {
    it('opens after the enter delay, and closes as the pointer leaves', () => {
      renderWithTheme(view())
      noTooltip()
      fireEvent.mouseEnter(button())
      tick(99)
      noTooltip()
      tick(1)
      expect(tooltip()).toHaveTextContent('Save')
      fireEvent.mouseLeave(button())
      tick(0)
      noTooltip()
    })

    it('waits as long as it is told, both ways', () => {
      renderWithTheme(view({ enterDelay: 300, leaveDelay: 200 }))
      fireEvent.mouseEnter(button())
      tick(299)
      noTooltip()
      tick(1)
      expect(tooltip()).toBeInTheDocument()
      fireEvent.mouseLeave(button())
      tick(199)
      expect(tooltip()).toBeInTheDocument()
      tick(1)
      noTooltip()
    })

    it('does not open if the pointer leaves first', () => {
      renderWithTheme(view())
      fireEvent.mouseEnter(button())
      tick(50)
      fireEvent.mouseLeave(button())
      tick(500)
      noTooltip()
    })

    it('stays open while the pointer is on the tooltip itself, and closes as it leaves it', () => {
      renderWithTheme(view())
      fireEvent.mouseEnter(button())
      tick(100)
      fireEvent.mouseLeave(button())
      fireEvent.mouseEnter(tooltip())
      tick(500)
      expect(tooltip()).toBeInTheDocument()
      fireEvent.mouseLeave(tooltip())
      tick(0)
      noTooltip()
    })

    it('is not opened by hover when it is not to be', () => {
      renderWithTheme(view({ shouldOpenOnHover: false }))
      fireEvent.mouseEnter(button())
      tick(500)
      noTooltip()
      fireEvent.mouseLeave(button())
      tick(500)
      noTooltip()
    })

    it('is held open, as the pointer is on it, only with hover on', () => {
      renderWithTheme(view({ shouldOpenOnHover: false, defaultOpen: true }))
      expect(tooltip()).toBeInTheDocument()
      fireEvent.mouseEnter(tooltip())
      fireEvent.mouseLeave(tooltip())
      tick(500)
      expect(tooltip()).toBeInTheDocument()
    })
  })

  describe('on focus', () => {
    it('opens on keyboard focus, and closes on blur', () => {
      stubFocusVisible(true)
      renderWithTheme(view())
      fireEvent.focus(button())
      tick(100)
      expect(tooltip()).toBeInTheDocument()
      fireEvent.blur(button())
      tick(0)
      noTooltip()
    })

    it('does not open for a focus the pointer gave', () => {
      stubFocusVisible(false)
      renderWithTheme(view())
      fireEvent.focus(button())
      tick(500)
      noTooltip()
    })

    it('takes any focus for the keyboard where a browser has no :focus-visible', () => {
      const matches = Element.prototype.matches
      vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
        this: Element,
        selector: string
      ) {
        if (selector === ':focus-visible') throw new SyntaxError('not a selector')
        return matches.call(this, selector)
      })
      renderWithTheme(view())
      fireEvent.focus(button())
      tick(100)
      expect(tooltip()).toBeInTheDocument()
    })

    it('is not opened by focus when it is not to be', () => {
      renderWithTheme(view({ shouldOpenOnFocus: false }))
      fireEvent.focus(button())
      tick(500)
      noTooltip()
      fireEvent.blur(button())
    })
  })

  describe('on touch', () => {
    it('opens after a long touch, and closes a while after it ends', () => {
      renderWithTheme(view())
      fireEvent.touchStart(button())
      tick(699)
      noTooltip()
      tick(1)
      expect(tooltip()).toBeInTheDocument()
      fireEvent.touchEnd(button())
      tick(1499)
      expect(tooltip()).toBeInTheDocument()
      tick(1)
      noTooltip()
    })

    it('does not open for a touch that ends first, or is cancelled', () => {
      renderWithTheme(view())
      fireEvent.touchStart(button())
      tick(300)
      fireEvent.touchEnd(button())
      tick(5000)
      noTooltip()
      fireEvent.touchStart(button())
      tick(300)
      fireEvent.touchCancel(button())
      tick(5000)
      noTooltip()
    })

    it('takes the touch delays it is given', () => {
      renderWithTheme(view({ enterTouchDelay: 50, leaveTouchDelay: 80 }))
      fireEvent.touchStart(button())
      tick(50)
      expect(tooltip()).toBeInTheDocument()
      fireEvent.touchEnd(button())
      tick(80)
      noTooltip()
    })

    it('is not opened by touch when it is not to be', () => {
      renderWithTheme(view({ shouldOpenOnTouch: false }))
      fireEvent.touchStart(button())
      tick(1000)
      noTooltip()
      fireEvent.touchEnd(button())
      fireEvent.touchCancel(button())
    })
  })

  describe('closing', () => {
    it('closes on Escape, at once, and leaves other keys alone', () => {
      renderWithTheme(view({ defaultOpen: true }))
      fireEvent.keyDown(document, { key: 'a' })
      tick(0)
      expect(tooltip()).toBeInTheDocument()
      fireEvent.keyDown(document, { key: 'Escape' })
      tick(0)
      noTooltip()
    })

    it('stops its clock when it goes', () => {
      const onOpen = vi.fn()
      const { unmount } = renderWithTheme(view({ onOpen }))
      fireEvent.mouseEnter(button())
      unmount()
      tick(1000)
      expect(onOpen).not.toHaveBeenCalled()
    })
  })

  describe('open or closed', () => {
    it('is open at once with defaultOpen', () => {
      renderWithTheme(view({ defaultOpen: true }))
      expect(tooltip()).toBeInTheDocument()
    })

    it('tells onOpen and onClose once each, however often it is asked', () => {
      const onOpen = vi.fn()
      const onClose = vi.fn()
      renderWithTheme(view({ onOpen, onClose }))
      fireEvent.mouseEnter(button())
      tick(100)
      fireEvent.mouseEnter(button())
      tick(100)
      expect(onOpen).toHaveBeenCalledTimes(1)
      fireEvent.mouseLeave(button())
      tick(0)
      fireEvent.mouseLeave(button())
      tick(0)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it("is the owner's with isOpen: it asks, and does not move itself", () => {
      const onOpen = vi.fn()
      const onClose = vi.fn()
      const { rerender } = renderWithTheme(view({ isOpen: false, onOpen, onClose }))
      fireEvent.mouseEnter(button())
      tick(100)
      expect(onOpen).toHaveBeenCalledTimes(1)
      noTooltip()
      rerender(view({ isOpen: true, onOpen, onClose }))
      expect(tooltip()).toBeInTheDocument()
      fireEvent.mouseLeave(button())
      tick(0)
      expect(onClose).toHaveBeenCalledTimes(1)
      expect(tooltip()).toBeInTheDocument()
    })

    it('works with no onOpen or onClose', () => {
      renderWithTheme(view())
      fireEvent.mouseEnter(button())
      tick(100)
      fireEvent.mouseLeave(button())
      tick(0)
      noTooltip()
    })

    it('draws nothing for no title', () => {
      const { unmount } = renderWithTheme(view({ title: undefined, defaultOpen: true }))
      noTooltip()
      expect(button()).not.toHaveAttribute('aria-label')
      unmount()
      const { unmount: second } = renderWithTheme(view({ title: null, defaultOpen: true }))
      noTooltip()
      second()
      renderWithTheme(view({ title: '', defaultOpen: true }))
      noTooltip()
    })
  })

  describe('naming and describing', () => {
    it('names its child by its title, when that is text', () => {
      renderWithTheme(view())
      expect(button()).toHaveAttribute('aria-label', 'Save')
    })

    it('leaves a name the child already has', () => {
      renderWithTheme(
        <Tooltip title="Save">
          <button type="button" aria-label="Own">
            Icon
          </button>
        </Tooltip>
      )
      expect(button()).toHaveAttribute('aria-label', 'Own')
    })

    it('names a child whose own name is empty', () => {
      renderWithTheme(
        <Tooltip title="Save">
          <button type="button" aria-label="" aria-labelledby={undefined}>
            Icon
          </button>
        </Tooltip>
      )
      expect(button()).toHaveAttribute('aria-label', 'Save')
    })

    it('names no child that is hidden from assistive technology', () => {
      const { unmount } = renderWithTheme(
        <Tooltip title="Save">
          <button type="button" aria-hidden="true">
            Icon
          </button>
        </Tooltip>
      )
      expect(button()).not.toHaveAttribute('aria-label')
      unmount()
      renderWithTheme(
        <Tooltip title="Save">
          <button type="button" aria-hidden>
            Icon
          </button>
        </Tooltip>
      )
      expect(button()).not.toHaveAttribute('aria-label')
    })

    it('names nothing by a title that is not text', () => {
      renderWithTheme(view({ title: <b>Bold</b> }))
      expect(button()).not.toHaveAttribute('aria-label')
    })

    it('describes its child, only while it is open, with shouldDescribeChild', () => {
      renderWithTheme(view({ shouldDescribeChild: true }))
      expect(button()).not.toHaveAttribute('aria-label')
      expect(button()).not.toHaveAttribute('aria-describedby')
      fireEvent.mouseEnter(button())
      tick(100)
      expect(button()).toHaveAttribute('aria-describedby', tooltip().id)
      expect(button()).toHaveAccessibleDescription('Save')
    })

    it('adds to a description the child already has', () => {
      renderWithTheme(
        <>
          <span id="help">Help</span>
          <Tooltip title="Save" shouldDescribeChild defaultOpen>
            <button type="button" aria-describedby="help">
              Icon
            </button>
          </Tooltip>
        </>
      )
      expect(button()).toHaveAttribute('aria-describedby', `help ${tooltip().id}`)
    })

    it('keeps the description the child has while it is closed', () => {
      renderWithTheme(
        <Tooltip title="Save" shouldDescribeChild>
          <button type="button" aria-describedby="help">
            Icon
          </button>
        </Tooltip>
      )
      expect(button()).toHaveAttribute('aria-describedby', 'help')
    })
  })

  describe('what a parent hands it for its child', () => {
    it('goes on to the child: its id, aria props and handlers', () => {
      const calls: string[] = []
      renderWithTheme(
        <Tooltip
          title="More"
          id="trigger"
          aria-haspopup="menu"
          aria-expanded={false}
          onClick={() => calls.push('forwarded')}
          onKeyDown={() => calls.push('keydown')}
        >
          <button type="button" onClick={() => calls.push('own')}>
            Icon
          </button>
        </Tooltip>
      )
      expect(button()).toHaveAttribute('id', 'trigger')
      expect(button()).toHaveAttribute('aria-haspopup', 'menu')
      expect(button()).toHaveAttribute('aria-expanded', 'false')
      fireEvent.click(button())
      fireEvent.keyDown(button(), { key: 'Enter' })
      // The child's own handler first, then the one it was handed.
      expect(calls).toEqual(['own', 'forwarded', 'keydown'])
    })

    it('gives the ref to the child, with its own, and places the tooltip against the child', () => {
      const forwarded = { current: null as HTMLElement | null }
      const own = { current: null as HTMLButtonElement | null }
      renderWithTheme(
        <Tooltip title="More" ref={forwarded} defaultOpen>
          <button type="button" ref={own}>
            Icon
          </button>
        </Tooltip>
      )
      expect(forwarded.current).toBe(button())
      expect(own.current).toBe(button())
      expect(tooltip().style.visibility).toBe('visible')
    })

    it('runs the handler of the tooltip and the one it was handed on the same event', () => {
      const forwarded = vi.fn()
      renderWithTheme(view({ onMouseEnter: forwarded }))
      fireEvent.mouseEnter(button())
      tick(100)
      expect(forwarded).toHaveBeenCalledTimes(1)
      expect(tooltip()).toBeInTheDocument()
    })

    it('adds a description it was handed to the child own and to its own', () => {
      renderWithTheme(
        <>
          <span id="own">Own</span>
          <span id="handed">Handed</span>
          <Tooltip title="Save" aria-describedby="handed" shouldDescribeChild defaultOpen>
            <button type="button" aria-describedby="own">
              Icon
            </button>
          </Tooltip>
        </>
      )
      expect(button()).toHaveAttribute('aria-describedby', `own handed ${tooltip().id}`)
    })

    it('does not name a child it was handed a name for', () => {
      renderWithTheme(view({ 'aria-label': 'Handed' }))
      expect(button()).toHaveAttribute('aria-label', 'Handed')
    })

    it('leaves what it was handed as undefined alone', () => {
      renderWithTheme(view({ id: undefined }))
      expect(button()).not.toHaveAttribute('id')
    })
  })

  describe('a persistent description', () => {
    const persistent = (props: Partial<TooltipProps> = {}) =>
      view({ shouldDescribeChild: true, isDescriptionPersistent: true, ...props })

    it('describes the child while the tooltip is closed, by a hidden copy of the title', () => {
      renderWithTheme(persistent())
      noTooltip()
      expect(button()).toHaveAccessibleDescription('Save')
      expect(button().getAttribute('aria-describedby')).toMatch(/-description$/)
    })

    it('does not read the open tooltip as well', () => {
      renderWithTheme(persistent())
      const before = button().getAttribute('aria-describedby')
      fireEvent.mouseEnter(button())
      tick(100)
      expect(tooltip()).toHaveTextContent('Save')
      expect(button().getAttribute('aria-describedby')).toBe(before)
      expect(button()).toHaveAccessibleDescription('Save')
    })

    it('adds to a description the child already has', () => {
      renderWithTheme(
        <>
          <span id="help">Help</span>
          <Tooltip title="Save" shouldDescribeChild isDescriptionPersistent>
            <button type="button" aria-describedby="help">
              Icon
            </button>
          </Tooltip>
        </>
      )
      expect(button().getAttribute('aria-describedby')).toMatch(/^help .+-description$/)
      expect(button()).toHaveAccessibleDescription('Help Save')
    })

    it('has no copy without a title, and none without shouldDescribeChild', () => {
      const { unmount } = renderWithTheme(persistent({ title: '' }))
      expect(button()).not.toHaveAttribute('aria-describedby')
      unmount()
      renderWithTheme(view({ isDescriptionPersistent: true }))
      expect(button()).toHaveAttribute('aria-label', 'Save')
      expect(button()).not.toHaveAttribute('aria-describedby')
    })

    it('keeps a title that is not text as it is', () => {
      renderWithTheme(persistent({ title: <b>Bold</b> }))
      expect(button()).toHaveAccessibleDescription('Bold')
    })

    it('is set for every tooltip by the theme', () => {
      const theme = themeWith({
        Tooltip: { defaultProps: { shouldDescribeChild: true, isDescriptionPersistent: true } },
      })
      render(view(), { wrapper: withTheme(theme) })
      expect(button()).toHaveAccessibleDescription('Save')
    })
  })

  describe('a tooltip that is not interactive', () => {
    const open = (props: Partial<TooltipProps> = {}) => {
      renderWithTheme(view(props))
      fireEvent.mouseEnter(button())
      tick(100)
    }

    it('takes no pointer events, where an interactive one does', () => {
      open({ isInteractive: false })
      expect(tooltip()).toHaveStyle({ pointerEvents: 'none' })
    })

    it('is not kept open by the pointer moving onto it, where an interactive one is', () => {
      open({ isInteractive: false })
      fireEvent.mouseLeave(button())
      fireEvent.mouseEnter(tooltip())
      tick(0)
      noTooltip()
    })

    it('is interactive by default: the pointer on it keeps it open', () => {
      open()
      expect(tooltip()).not.toHaveStyle({ pointerEvents: 'none' })
      fireEvent.mouseLeave(button())
      fireEvent.mouseEnter(tooltip())
      tick(0)
      expect(tooltip()).toBeInTheDocument()
    })

    it('is set for every tooltip by the theme', () => {
      const theme = themeWith({ Tooltip: { defaultProps: { isInteractive: false } } })
      render(view({ defaultOpen: true }), { wrapper: withTheme(theme) })
      expect(tooltip()).toHaveStyle({ pointerEvents: 'none' })
    })
  })

  describe('a press of the child', () => {
    it('closes an open tooltip, and says so when it is controlled', () => {
      const onClose = vi.fn()
      renderWithTheme(view({ defaultOpen: true, isOpen: true, onClose }))
      fireEvent.pointerDown(button())
      tick(0)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('closes one that is its own', () => {
      renderWithTheme(view())
      fireEvent.mouseEnter(button())
      tick(100)
      fireEvent.pointerDown(button())
      tick(0)
      noTooltip()
    })

    it('stops one that is about to open', () => {
      renderWithTheme(view())
      fireEvent.mouseEnter(button())
      tick(50)
      fireEvent.pointerDown(button())
      tick(1000)
      noTooltip()
    })

    it('leaves a touch to its long press: it does not close an open tooltip', () => {
      renderWithTheme(view({ defaultOpen: true }))
      fireEvent.pointerDown(button(), { pointerType: 'touch' })
      tick(1000)
      expect(tooltip()).toBeInTheDocument()
    })

    it('closes it from the wrapper of a disabled child, too', () => {
      renderWithTheme(
        <Tooltip title="Save" defaultOpen>
          <button type="button" disabled>
            Icon
          </button>
        </Tooltip>
      )
      fireEvent.pointerDown(button().parentElement as HTMLElement)
      tick(0)
      noTooltip()
    })
  })

  describe('a disabled child', () => {
    const disabled = () => (
      <Tooltip title="Save">
        <button type="button" disabled>
          Icon
        </button>
      </Tooltip>
    )

    it('opens as the pointer enters it, on a wrapper that takes the handlers', () => {
      renderWithTheme(disabled())
      const target = button().parentElement as HTMLElement
      expect(target.tagName).toBe('SPAN')
      fireEvent.mouseEnter(target)
      tick(100)
      expect(tooltip()).toHaveTextContent('Save')
      fireEvent.mouseLeave(target)
      tick(0)
      noTooltip()
    })

    it('keeps the control its own ref, and names or describes it as for any other', () => {
      const ref = { current: null as HTMLButtonElement | null }
      renderWithTheme(
        <Tooltip title="Save">
          <button type="button" disabled ref={ref}>
            Icon
          </button>
        </Tooltip>
      )
      expect(ref.current).toBe(button())
      expect(button()).toHaveAttribute('aria-label', 'Save')
    })

    it('does not wrap a control that is not disabled', () => {
      renderWithTheme(view())
      expect(button().parentElement?.tagName).not.toBe('SPAN')
    })
  })

  describe('at a point', () => {
    const at = (props: Partial<TooltipProps> = {}) => (
      <Tooltip title="Move the track" anchorPosition={{ top: 300, left: 400 }} isOpen {...props} />
    )

    it('needs no child: it is open when it is asked to be, beside the point', () => {
      renderWithTheme(at())
      expect(tooltip()).toHaveTextContent('Move the track')
      // Above the point, a gap away, and as wide as it is.
      expect(tooltip().style.top).toBe('292px')
      expect(tooltip().style.left).toBe('400px')
      expect(tooltip().style.visibility).toBe('visible')
    })

    it('is closed when it is not asked to be, and says nothing without a title', () => {
      const { rerender } = renderWithTheme(at({ isOpen: false }))
      noTooltip()
      rerender(at({ title: '' }))
      noTooltip()
    })

    it('follows the point and the title as they change', () => {
      const { rerender } = renderWithTheme(at())
      rerender(at({ title: 'Agents', anchorPosition: { top: 500, left: 120 } }))
      expect(tooltip()).toHaveTextContent('Agents')
      expect(tooltip().style.top).toBe('492px')
      expect(tooltip().style.left).toBe('120px')
    })

    it('describes no child, and has no hidden copy of its title', () => {
      renderWithTheme(at({ shouldDescribeChild: true, isDescriptionPersistent: true }))
      expect(screen.queryByRole('button', { hidden: true })).not.toBeInTheDocument()
      expect(document.querySelector('[id$="-description"]')).toBeNull()
    })

    it('is not opened or closed by its child: only isOpen does', () => {
      const onOpen = vi.fn()
      const onClose = vi.fn()
      stubFocusVisible(true)
      renderWithTheme(
        at({ isOpen: false, onOpen, onClose, children: <button type="button">Icon</button> })
      )
      fireEvent.mouseEnter(button())
      fireEvent.focus(button())
      fireEvent.touchStart(button())
      tick(1000)
      noTooltip()
      expect(onOpen).not.toHaveBeenCalled()
      expect(onClose).not.toHaveBeenCalled()
    })

    it('is not closed by the pointer leaving it either', () => {
      const onClose = vi.fn()
      renderWithTheme(at({ onClose }))
      fireEvent.mouseEnter(tooltip())
      fireEvent.mouseLeave(tooltip())
      tick(1000)
      expect(onClose).not.toHaveBeenCalled()
      expect(tooltip()).toBeInTheDocument()
    })

    it('drops an open its child asked for before it was put at a point', () => {
      const onOpen = vi.fn()
      const child = <button type="button">Icon</button>
      const { rerender } = renderWithTheme(
        <Tooltip title="Save" onOpen={onOpen}>
          {child}
        </Tooltip>
      )
      fireEvent.mouseEnter(button())
      tick(50)
      rerender(
        <Tooltip title="Save" onOpen={onOpen} anchorPosition={{ top: 300, left: 200 }}>
          {child}
        </Tooltip>
      )
      tick(1000)
      noTooltip()
      expect(onOpen).not.toHaveBeenCalled()
    })

    it('still carries out a close asked for before it was put at a point', () => {
      const child = <button type="button">Icon</button>
      const { rerender } = renderWithTheme(
        <Tooltip title="Save" leaveDelay={200} defaultOpen>
          {child}
        </Tooltip>
      )
      expect(tooltip()).toBeInTheDocument()
      fireEvent.mouseLeave(button())
      rerender(
        <Tooltip title="Save" leaveDelay={200} anchorPosition={{ top: 300, left: 200 }} defaultOpen>
          {child}
        </Tooltip>
      )
      tick(200)
      noTooltip()
    })

    it('does not wrap a disabled child, which has nothing to listen for', () => {
      renderWithTheme(
        at({
          children: (
            <button type="button" disabled>
              Icon
            </button>
          ),
        })
      )
      expect(button().parentElement?.tagName).not.toBe('SPAN')
    })

    it('is placed at the point, not beside the child, when it has one', () => {
      renderWithTheme(
        at({ children: <button type="button">Icon</button>, shouldOpenOnHover: false })
      )
      expect(tooltip().style.top).toBe('292px')
      expect(button()).toHaveAttribute('aria-label', 'Move the track')
    })
  })

  describe('the child', () => {
    it('keeps its own handlers and ref', () => {
      const onMouseEnter = vi.fn()
      const ref = vi.fn()
      renderWithTheme(
        <Tooltip title="Save">
          <button type="button" onMouseEnter={onMouseEnter} ref={ref}>
            Icon
          </button>
        </Tooltip>
      )
      fireEvent.mouseEnter(button())
      expect(onMouseEnter).toHaveBeenCalledTimes(1)
      expect(ref).toHaveBeenCalledWith(button())
      tick(100)
      expect(tooltip()).toBeInTheDocument()
    })

    it('never takes the focus', () => {
      renderWithTheme(view({ defaultOpen: true }))
      expect(tooltip()).not.toHaveAttribute('tabindex')
      expect(document.body).toHaveFocus()
    })
  })

  describe('where it sits', () => {
    // jsdom lays nothing out: the child is at 100, 100 and 50 by 20; the tooltip is 40 by 16.
    const anchorRect = {
      left: 100,
      top: 100,
      width: 50,
      height: 20,
      right: 150,
      bottom: 120,
      x: 100,
      y: 100,
    } as DOMRect

    const lay = () => {
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40)
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(16)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.getAttribute('role') !== 'tooltip') return anchorRect
        const left = Number.parseFloat(this.style.left) || 0
        const top = Number.parseFloat(this.style.top) || 0
        return { left, top, width: 40, height: 16, right: left + 40, bottom: top + 16 } as DOMRect
      })
    }

    it('is fixed above everything but the layers above it, hidden until placed', () => {
      renderWithTheme(view({ defaultOpen: true }))
      expect(tooltip()).toHaveStyle({
        position: 'fixed',
        zIndex: String(darkTheme.zOrder.tooltip),
      })
    })

    it('takes the layer it is given', () => {
      renderWithTheme(view({ defaultOpen: true, layer: 'modal' }))
      expect(tooltip()).toHaveStyle({ zIndex: String(darkTheme.zOrder.modal) })
    })

    it('sits above its child by default, a gap away', () => {
      lay()
      renderWithTheme(view({ defaultOpen: true }))
      // The child's top (100) less the gap (8) less the tooltip's height (16).
      expect(tooltip().style.top).toBe('76px')
    })

    it.each([
      ['bottom', 'top', '128px'],
      ['left', 'left', '52px'],
      ['right', 'left', '158px'],
    ] as const)('sits to the %s of its child', (placement, property, expected) => {
      lay()
      renderWithTheme(view({ defaultOpen: true, placement }))
      expect(tooltip().style[property]).toBe(expected)
    })

    it('takes the side with the most room for auto, and lines up for auto-start', () => {
      lay()
      const { unmount } = renderWithTheme(view({ defaultOpen: true, placement: 'auto' }))
      // Most room is to the right of a child at the top left of the window.
      expect(tooltip().style.left).toBe('158px')
      unmount()
      const { unmount: second } = renderWithTheme(
        view({ defaultOpen: true, placement: 'right-start' })
      )
      const fixed = { left: tooltip().style.left, top: tooltip().style.top }
      second()
      renderWithTheme(view({ defaultOpen: true, placement: 'auto-start' }))
      expect({ left: tooltip().style.left, top: tooltip().style.top }).toEqual(fixed)
    })

    it('takes a class name and a test id on its surface', () => {
      renderWithTheme(view({ defaultOpen: true, className: 'extra', 'data-testid': 'surface' }))
      expect(screen.getByTestId('surface')).toHaveClass('extra')
    })
  })

  describe('slots', () => {
    it('puts the style, class name and attributes of a slot on its surface and its arrow', () => {
      renderWithTheme(
        view({
          defaultOpen: true,
          hasArrow: true,
          className: 'extra',
          style: [false, overrides.second],
          'data-testid': 'surface',
          slotProps: {
            root: { className: 'mine', style: overrides.first, 'data-mark': 'root' },
            arrow: { className: 'point', style: overrides.first, 'aria-description': 'Arrow' },
          },
        })
      )
      expect(tooltip()).toHaveClass('mine', 'extra')
      expect(tooltip()).toHaveAttribute('data-mark', 'root')
      expect(tooltip()).toHaveAttribute('data-testid', 'surface')
      expect(tooltip()).toHaveAttribute('role', 'tooltip')
      // The style prop wins over slotProps.root.style.
      expect(lastColor(tooltip())).toBe('rgb(4, 5, 6)')
      const arrow = tooltip().querySelector('[aria-hidden="true"]') as HTMLElement
      expect(arrow).toHaveClass('point')
      expect(arrow).toHaveAttribute('aria-description', 'Arrow')
      expect(lastColor(arrow)).toBe('rgb(1, 2, 3)')
    })

    it('takes the test id of the root slot', () => {
      renderWithTheme(view({ defaultOpen: true, slotProps: { root: { 'data-testid': 'slot' } } }))
      expect(tooltip()).toHaveAttribute('data-testid', 'slot')
    })

    it('draws its surface and its arrow as the elements given, keeping the styles', () => {
      renderWithTheme(
        view({
          defaultOpen: true,
          hasArrow: true,
          slots: { root: 'section', arrow: 'i' },
        })
      )
      expect(tooltip().tagName).toBe('SECTION')
      expect(tooltip()).toHaveStyle({ position: 'fixed' })
      expect((tooltip().querySelector('[aria-hidden="true"]') as HTMLElement).tagName).toBe('I')
    })
  })

  describe('the arrow', () => {
    const arrow = () => tooltip().querySelector('[aria-hidden="true"]')

    it('is drawn only when asked for, and hidden from assistive technology', () => {
      const { unmount } = renderWithTheme(view({ defaultOpen: true }))
      expect(arrow()).toBeNull()
      unmount()
      renderWithTheme(view({ defaultOpen: true, hasArrow: true }))
      expect(arrow()).toBeInTheDocument()
    })

    const anchorRect = {
      left: 100,
      top: 100,
      width: 50,
      height: 20,
      right: 150,
      bottom: 120,
      x: 100,
      y: 100,
    } as DOMRect
    const lay = () => {
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40)
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(16)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.getAttribute('role') !== 'tooltip') return anchorRect
        const left = Number.parseFloat(this.style.left) || 0
        const top = Number.parseFloat(this.style.top) || 0
        return { left, top, width: 40, height: 16, right: left + 40, bottom: top + 16 } as DOMRect
      })
    }

    it.each([
      ['top', 'bottom'],
      ['bottom', 'top'],
      ['left', 'right'],
      ['right', 'left'],
    ] as const)('sticks out of the edge that faces the child: %s', (placement, edge) => {
      lay()
      renderWithTheme(view({ defaultOpen: true, hasArrow: true, placement }))
      expect(getComputedStyle(arrow() as HTMLElement)[edge]).toBe('-4px')
    })

    it('points at the middle of the child, kept inside the tooltip', () => {
      lay()
      renderWithTheme(view({ defaultOpen: true, hasArrow: true, placement: 'top-start' }))
      // The child's middle is 125 and the tooltip, lined up with the child's own edge, starts at 100:
      // the middle is 25 along it, less half the arrow.
      expect(getComputedStyle(arrow() as HTMLElement).left).toBe('21px')
    })
  })

  describe('surface', () => {
    it('is square, on the modal background, in the theme text, by default', () => {
      renderWithTheme(view({ defaultOpen: true }))
      expect(tooltip()).toHaveStyle({
        borderRadius: darkTheme.radii.sq,
        backgroundColor: darkTheme.background.modal,
        color: darkTheme.text.initial,
      })
    })

    it('takes a radius, a background and a text color of its own, its arrow following', () => {
      renderWithTheme(
        view({
          defaultOpen: true,
          hasArrow: true,
          borderRadius: 'lg',
          bg: 'paper',
          textColor: 'secondary',
        })
      )
      expect(tooltip()).toHaveStyle({
        borderRadius: darkTheme.radii.lg,
        backgroundColor: darkTheme.background.paper,
        color: darkTheme.text.secondary,
      })
      const arrow = tooltip().querySelector('[aria-hidden="true"]') as HTMLElement
      expect(getComputedStyle(arrow).backgroundColor).toBe(
        getComputedStyle(tooltip()).backgroundColor
      )
    })

    it('takes them from the theme', () => {
      const theme = themeWith({
        Tooltip: { defaultProps: { borderRadius: 'md', bg: 'paper', textColor: 'secondary' } },
      })
      render(view({ defaultOpen: true }), { wrapper: withTheme(theme) })
      expect(tooltip()).toHaveStyle({
        borderRadius: darkTheme.radii.md,
        backgroundColor: darkTheme.background.paper,
        color: darkTheme.text.secondary,
      })
    })
  })

  describe('theme', () => {
    it('takes its defaults from the theme, an own prop winning', () => {
      const theme = themeWith({
        Tooltip: {
          defaultProps: {
            placement: 'bottom',
            hasArrow: true,
            enterDelay: 10,
            leaveDelay: 20,
            enterTouchDelay: 30,
            leaveTouchDelay: 40,
            shouldDescribeChild: true,
            shouldOpenOnHover: false,
            shouldOpenOnFocus: false,
            shouldOpenOnTouch: false,
            layer: 'modal',
          },
        },
      })
      const { unmount } = render(view({ defaultOpen: true }), { wrapper: withTheme(theme) })
      expect(tooltip()).toHaveStyle({ zIndex: String(darkTheme.zOrder.modal) })
      expect(tooltip().querySelector('[aria-hidden="true"]')).toBeInTheDocument()
      fireEvent.mouseEnter(button())
      tick(1000)
      expect(tooltip()).toBeInTheDocument()
      unmount()
      render(
        view({
          shouldOpenOnHover: true,
          enterDelay: 5,
          layer: 'tooltip',
          shouldDescribeChild: false,
          hasArrow: false,
        }),
        { wrapper: withTheme(theme) }
      )
      fireEvent.mouseEnter(button())
      tick(5)
      expect(tooltip()).toHaveStyle({ zIndex: String(darkTheme.zOrder.tooltip) })
    })

    it('styles the surface and the arrow from styleOverrides', () => {
      const theme = themeWith({
        Tooltip: { styleOverrides: { root: { opacity: 0.9 }, arrow: { opacity: 0.8 } } },
      })
      render(view({ defaultOpen: true, hasArrow: true }), { wrapper: withTheme(theme) })
      expect(tooltip()).toHaveStyle({ opacity: '0.9' })
      expect(tooltip().querySelector('[aria-hidden="true"]')).toHaveStyle({ opacity: '0.8' })
    })
  })
})
