import { render, screen } from '@testing-library/react'
import { createRef, type ComponentType, type Ref } from 'react'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import {
  BaseView,
  ModalLayer,
  useModalScope,
  type ModalLayerProps,
  type ModalScopeBinding,
  type ModalScopeOptions,
} from '.'

const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

// What the hook gave on each render, the last at the end.
const seen: ModalScopeBinding[] = []
function Scoped({
  id = 'root',
  isOpen = true,
  onClose = () => {},
  rootRef,
  disableScrollLock,
  disableAriaHidden,
  ...layer
}: Partial<ModalScopeOptions & ModalLayerProps> & { id?: string }) {
  const binding = useModalScope({
    isOpen,
    onClose,
    rootRef: rootRef as Ref<Element>,
    container: layer.container,
    disableScrollLock,
    disableAriaHidden,
  })
  seen.push(binding)
  const { rootProps } = binding
  return (
    <ModalLayer isOpen={isOpen} onClose={onClose} {...layer}>
      <Box data-testid={id} {...rootProps}>
        Content
      </Box>
    </ModalLayer>
  )
}

const shownModal = () => document.querySelector('[data-host="Modal"]')

describe('useModalScope and ModalLayer', () => {
  it('render nothing while closed', () => {
    render(<Scoped isOpen={false} />)
    expect(screen.queryByTestId('root')).toBeNull()
  })

  it("draw an open modal over the page: the body's on the web, the platform's own modal on a phone", () => {
    render(
      <>
        <Box data-testid="page" />
        <Scoped />
      </>
    )
    expect(screen.getByTestId('root').parentElement).toBe(
      platform.select({ web: document.body, native: shownModal() })
    )
    platform.select({
      web: () => {
        expect(document.body.style.overflow).toBe('hidden')
        expect(screen.getByTestId('page').parentElement!.getAttribute('aria-hidden')).toBe('true')
      },
      native: () => {
        expect(platform.hostName('root')).toBe('View')
      },
    })()
  })

  it("close on Escape (the back button on a phone) and on the screen reader's escape, with `escapeKey`", () => {
    const onClose = vi.fn()
    render(<Scoped onClose={onClose} />)
    overlay.escape()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'escapeKey')
    overlay.accessibilityEscape(platform.select({ web: 'root', native: 'root' }))
    expect(onClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 2 }))
  })

  it('keep the content mounted while closed, and render it in place, on the web', () => {
    const { container } = render(
      <Scoped isOpen={false} shouldKeepMounted shouldUsePortal={false} />
    )
    expect(screen.queryByTestId('root')?.parentElement).toBe(
      platform.select({ web: container, native: undefined })
    )
  })

  it('portal into a container of the page, and leave its scroll and its children on request', () => {
    const container = document.createElement('div')
    const sibling = document.createElement('div')
    document.body.append(container, sibling)
    render(<Scoped container={container} disableScrollLock disableAriaHidden />)
    platform.select({
      web: () => {
        expect(screen.getByTestId('root').parentElement).toBe(container)
        expect(container.style.overflow).toBe('')
        expect(sibling.getAttribute('aria-hidden')).toBeNull()
      },
      native: () => {},
    })()
    container.remove()
    sibling.remove()
  })

  it('give the root to a ref of its own, and tell which modal is on top, on the web', () => {
    const objectRef = createRef<Element>()
    const callbackRef = vi.fn()
    const { unmount } = render(
      <>
        <Scoped id="first" rootRef={objectRef} />
        <Scoped id="second" rootRef={callbackRef} />
      </>
    )
    expect(seen.at(-1)!.isTopModal()).toBe(true)
    platform.select({
      web: () => {
        expect(objectRef.current).toBe(screen.getByTestId('first'))
        expect(callbackRef).toHaveBeenCalledWith(screen.getByTestId('second'))
      },
      native: () => {},
    })()
    unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
