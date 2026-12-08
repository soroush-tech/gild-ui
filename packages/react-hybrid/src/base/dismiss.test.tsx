import { fireEvent, render, screen } from '@testing-library/react'
import { useRef, type ComponentType } from 'react'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import { BaseView, useDismiss, useOutsidePress, type DismissOptions } from '.'

const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

function Layer({
  id,
  hasInside = true,
  ...options
}: Partial<DismissOptions> & { id: string; hasInside?: boolean }) {
  const insideRef = useRef(null)
  const { layerProps } = useDismiss({
    isOpen: true,
    onEscape: () => {},
    ...options,
    insideRef: hasInside ? insideRef : undefined,
  })
  return (
    <Box data-testid={id} {...layerProps}>
      <Box data-testid={`${id}-inside`} ref={insideRef} />
    </Box>
  )
}

/** A key of the web on the focused element, which a phone has none of. */
const keyOnWeb = (init: KeyboardEventInit & { keyCode?: number }) =>
  platform.select({ web: () => fireEvent.keyDown(document.body, init), native: () => {} })()

describe('useDismiss', () => {
  it('closes the overlay opened last on Escape (the back button on a phone), one at a time', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(
      <>
        <Layer id="first" onEscape={first} />
        <Layer id="second" onEscape={second} />
      </>
    )
    overlay.escape()
    expect(second).toHaveBeenCalledOnce()
    expect(first).not.toHaveBeenCalled()
    rerender(
      <>
        <Layer id="first" onEscape={first} />
        <Layer id="second" onEscape={second} isOpen={false} />
      </>
    )
    overlay.escape()
    expect(first).toHaveBeenCalledOnce()
    expect(second).toHaveBeenCalledOnce()
  })

  it('takes the latest handler, and listens no more once closed or gone', () => {
    const before = vi.fn()
    const after = vi.fn()
    const { rerender, unmount } = render(<Layer id="layer" onEscape={before} />)
    rerender(<Layer id="layer" onEscape={after} />)
    overlay.escape()
    expect(after).toHaveBeenCalledOnce()
    expect(before).not.toHaveBeenCalled()
    unmount()
    overlay.escape()
    expect(after).toHaveBeenCalledOnce()
  })

  it('lets another key be, and a key an input method is composing with', () => {
    const onEscape = vi.fn()
    render(<Layer id="layer" onEscape={onEscape} />)
    keyOnWeb({ key: 'Enter' })
    keyOnWeb({ key: 'Escape', keyCode: 229 })
    expect(onEscape).not.toHaveBeenCalled()
  })

  it("gives the layer the screen reader's escape on a phone", () => {
    const onEscape = vi.fn()
    render(<Layer id="layer" onEscape={onEscape} />)
    expect(typeof platform.hostProps('layer').onAccessibilityEscape).toBe(
      platform.select({ web: 'undefined', native: 'function' })
    )
    overlay.accessibilityEscape('layer')
    expect(onEscape).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
  })

  it('leaves the back button and the screen reader to others with `back: false`, on a phone', () => {
    const onEscape = vi.fn()
    render(<Layer id="layer" onEscape={onEscape} back={false} />)
    overlay.escape()
    expect(onEscape).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    expect(platform.hostProps('layer').onAccessibilityEscape).toBeUndefined()
  })

  it('calls onOutsidePress on a press outside the inside element, on the web', () => {
    const onOutsidePress = vi.fn()
    render(<Layer id="layer" onOutsidePress={onOutsidePress} />)
    platform.select({
      web: () => fireEvent.pointerDown(screen.getByTestId('layer-inside')),
      native: () => {},
    })()
    expect(onOutsidePress).not.toHaveBeenCalled()
    overlay.pressOutside()
    expect(onOutsidePress).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })

  it('takes every press as outside with no inside element, and none while closed', () => {
    const onOutsidePress = vi.fn()
    const { rerender } = render(
      <Layer id="layer" hasInside={false} onOutsidePress={onOutsidePress} />
    )
    overlay.pressOutside()
    expect(onOutsidePress).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    rerender(<Layer id="layer" hasInside={false} isOpen={false} onOutsidePress={onOutsidePress} />)
    overlay.pressOutside()
    expect(onOutsidePress).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })
})

describe('useOutsidePress', () => {
  it('calls onPress on a press outside the element, on the web; nothing on a phone', () => {
    const onPress = vi.fn()
    function Inside() {
      const insideRef = useRef(null)
      useOutsidePress({ isEnabled: true, insideRef, onPress })
      return <Box data-testid="inside" ref={insideRef} />
    }
    render(<Inside />)
    overlay.pressOutside()
    expect(onPress).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })
})
