import { act, render, screen } from '@testing-library/react'
import { useRef, type ComponentType } from 'react'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import { BaseView, measureInWindow, usePageScroll, type WindowMeasure } from '.'

const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

/** A box whose element a test measures through `measure`. */
function Measured({ onMeasure }: { onMeasure: (measure: WindowMeasure) => void }) {
  const ref = useRef<unknown>(null)
  return <Box data-testid="box" ref={ref} onClick={() => measureInWindow(ref.current, onMeasure)} />
}

/** The web's content is taller than its box where it scrolls: a phone's view is as big as its content. */
const scrollHeight = (height: number) =>
  platform.select({
    web: () =>
      Object.defineProperty(screen.getByTestId('box'), 'scrollHeight', {
        configurable: true,
        value: height,
      }),
    native: () => {},
  })()

afterEach(() => {
  overlay.setRtl(false)
})

describe('measureInWindow', () => {
  it('measures the element in the window, with its content and its direction', () => {
    const onMeasure = vi.fn()
    render(<Measured onMeasure={onMeasure} />)
    overlay.placeHost('box', { top: 10, left: 20, width: 30, height: 40 })
    scrollHeight(90)
    platform.press('box')
    expect(onMeasure).toHaveBeenCalledWith({
      top: 10,
      left: 20,
      width: 30,
      height: 40,
      contentWidth: platform.select({ web: 0, native: 30 }),
      contentHeight: platform.select({ web: 90, native: 40 }),
      isRtl: false,
    })
  })

  it('reads right to left as the page (the web) or the app (a phone) lays out', () => {
    const onMeasure = vi.fn()
    overlay.setRtl(true)
    render(<Measured onMeasure={onMeasure} />)
    overlay.placeHost('box', { top: 0, left: 0, width: 1, height: 1 })
    platform.press('box')
    expect(onMeasure).toHaveBeenCalledWith(expect.objectContaining({ isRtl: true }))
  })

  it('measures nothing that is not there', () => {
    const onMeasure = vi.fn()
    measureInWindow(null, onMeasure)
    expect(onMeasure).not.toHaveBeenCalled()
  })
})

describe('usePageScroll', () => {
  function Scrolled({ isEnabled, onScroll }: { isEnabled: boolean; onScroll: () => void }) {
    usePageScroll(isEnabled, onScroll)
    return null
  }

  /** A scroll of the page: of an element of it on the web, which a phone has none of. */
  const scroll = () =>
    act(() => {
      document.body.dispatchEvent(new Event('scroll'))
    })

  it('calls the latest handler on a scroll of the page, on the web only, while enabled', () => {
    const before = vi.fn()
    const after = vi.fn()
    const { rerender } = render(<Scrolled isEnabled onScroll={before} />)
    rerender(<Scrolled isEnabled onScroll={after} />)
    scroll()
    expect(before).not.toHaveBeenCalled()
    expect(after).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    rerender(<Scrolled isEnabled={false} onScroll={after} />)
    scroll()
    expect(after).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })
})
