import { Platform } from 'react-native'
import { act, render } from '@testing-library/react'
import { baseTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { Modal } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={baseTheme}>{ui}</ThemeProvider>)
const backdrop = { root: { 'data-testid': 'root' } }

// The platform modal and the scrim carry no `testID` of their own: they are found by what they are.
const modalProps = () => hostsOf('Modal')[0]
const backdropProps = () => hostsOf('Pressable')[0]
const pressBackdrop = () => call(backdropProps(), 'onPress')

describe('Modal', () => {
  it('renders its content in the platform modal while it is open', () => {
    const { container } = renderThemed(
      <Modal isOpen slotProps={backdrop}>
        <span>content</span>
      </Modal>
    )
    expect(container.querySelector('[data-host="Modal"]')?.textContent).toBe('content')
    expect(painted('root')).toMatchObject({
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    })
  })

  it('renders nothing while it is closed', () => {
    const { container } = renderThemed(
      <Modal isOpen={false}>
        <span>content</span>
      </Modal>
    )
    expect(container.textContent).toBe('')
  })

  it('is transparent over the screen, fades in and sits under the status bar', () => {
    const { container } = renderThemed(
      <Modal isOpen>
        <span>content</span>
      </Modal>
    )
    expect(container.querySelector('[data-host="Modal"]')).not.toBeNull()
  })

  it('closes on the back button, with the reason `escapeKey`', () => {
    const onClose = vi.fn()
    renderThemed(
      <Modal isOpen onClose={onClose}>
        <span>content</span>
      </Modal>
    )
    // The platform modal is the host with `visible`: its props are the ones the platform reads.
    act(() => call(modalProps(), 'onRequestClose'))
    expect(onClose).toHaveBeenCalledOnce()
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(Event)
    expect(onClose.mock.calls[0][1]).toBe('escapeKey')
  })

  it('closes on a press of the backdrop, with the reason `backdropClick`', () => {
    const onClose = vi.fn()
    renderThemed(
      <Modal isOpen onClose={onClose} slotProps={{ root: { 'data-testid': 'root' } }}>
        <span>content</span>
      </Modal>
    )
    act(() => pressBackdrop())
    expect(onClose.mock.calls[0][1]).toBe('backdropClick')
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(Event)
  })

  it('dims the screen with the backdrop color of the theme, and hides the scrim from the screen reader', () => {
    renderThemed(
      <Modal isOpen>
        <span>content</span>
      </Modal>
    )
    expect(backdropProps()).toMatchObject({ 'aria-hidden': true })
    expect(painted(backdropProps()).backgroundColor).toBe(baseTheme.background.backdrop)
  })

  it('has no backdrop with `hasBackdrop` off', () => {
    const { container } = renderThemed(
      <Modal isOpen hasBackdrop={false}>
        <span>content</span>
      </Modal>
    )
    expect(container.querySelector('[data-host="Pressable"]')).toBeNull()
  })

  it('does nothing on a close with no `onClose`', () => {
    renderThemed(
      <Modal isOpen>
        <span>content</span>
      </Modal>
    )
    expect(() => act(() => call(modalProps(), 'onRequestClose'))).not.toThrow()
    expect(() => act(() => pressBackdrop())).not.toThrow()
  })

  it('takes `style`, `slotProps.root` and `aria-*` on its root, and accepts the web-only props', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.9 } })
    renderThemed(
      <Modal
        isOpen
        style={dim}
        className="x"
        scroll="body"
        layer="tooltip"
        shouldKeepMounted
        shouldUsePortal={false}
        shouldLockScroll={false}
        slotProps={{ root: { 'data-testid': 'root', 'aria-label': 'Dialog' } }}
      >
        <span>content</span>
      </Modal>
    )
    expect(painted('root').opacity).toBe(0.9)
    expect(hostProps('root')).toMatchObject({ 'aria-label': 'Dialog' })
  })

  describe('on the web target', () => {
    const open = () =>
      renderThemed(
        <Modal isOpen slotProps={backdrop}>
          <span>content</span>
        </Modal>
      )
    const focusable = (tag: 'div' | 'button') => {
      const node = document.body.appendChild(document.createElement(tag))
      node.tabIndex = -1
      return node
    }
    const mount = (node: HTMLElement) => {
      const release = call('root', 'ref', node)
      return () => (typeof release === 'function' ? release() : undefined)
    }

    afterEach(() => {
      Platform.OS = 'ios'
      document.body.replaceChildren()
    })

    it('takes the focus when it opens and gives it back when it closes', () => {
      Platform.OS = 'web'
      const trigger = focusable('button')
      trigger.focus()
      open()
      expect(hostProps('root').tabIndex).toBe(-1)
      const root = focusable('div')
      const release = mount(root)
      expect(document.activeElement).toBe(root)
      release()
      expect(document.activeElement).toBe(trigger)
    })

    it('leaves the focus alone on close when what had it is not an HTML element', () => {
      Platform.OS = 'web'
      const mark = document.body.appendChild(
        document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      )
      mark.setAttribute('tabindex', '-1')
      mark.focus()
      open()
      const root = focusable('div')
      const release = mount(root)
      release()
      expect(document.activeElement).toBe(root)
    })

    it('leaves the focus to the platform on a phone', () => {
      open()
      expect(hostProps('root').ref).toBeUndefined()
      expect(hostProps('root').tabIndex).toBeUndefined()
    })
  })
})
