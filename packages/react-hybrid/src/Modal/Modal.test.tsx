import { render, screen } from '@testing-library/react'
import type { SyntheticEvent } from 'react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { renderThemed } from '../../test/render'
import { ThemeProvider } from '../ThemeProvider'
import { StyleSheet } from '..'
import { Pressable } from '../Pressable'
import { View } from '../View'
import { Modal, ModalManager, useModal, type ModalProps } from '.'

/** Renders under the dark theme, which a `rerender` keeps. */
const mount = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>,
  })

const content = (
  <View role="dialog" aria-label="Settings" data-testid="dialog">
    <Pressable data-testid="inside" onClick={() => {}}>
      Save
    </Pressable>
  </View>
)

const ui = (props: Partial<ModalProps> = {}) => (
  <Modal isOpen data-testid="modal" {...props}>
    {content}
  </Modal>
)

describe('Modal', () => {
  it('renders nothing while closed', () => {
    renderThemed(ui({ isOpen: false }))
    expect(screen.queryByTestId('dialog')).toBeNull()
  })

  it("draws its content over the page: fixed in the body on the web, the platform's modal on a phone", () => {
    renderThemed(ui())
    expect(platform.textOf('dialog')).toBe('Save')
    expect(platform.hostProps('modal').role).toBe('presentation')
    expect(platform.painted('modal')).toMatchObject(
      platform.select({
        web: { position: 'fixed', top: 0, left: 0, zIndex: darkTheme.zOrder.modal },
        native: { flex: 1, zIndex: darkTheme.zOrder.modal },
      })
    )
    platform.select({
      web: () => expect(screen.getByTestId('modal').parentElement).toBe(document.body),
      native: () => expect(document.querySelector('[data-host="Modal"]')).not.toBeNull(),
    })()
  })

  it('centres its content, or lets the root scroll it with `scroll="body"`, on the web', () => {
    const { rerender } = mount(ui())
    expect(platform.painted('modal')).toMatchObject(
      platform.select({ web: { alignItems: 'center', justifyContent: 'center' }, native: {} })
    )
    rerender(ui({ scroll: 'body', layer: 'drawer' }))
    expect(platform.painted('modal')).toMatchObject(
      platform.select({
        web: { flexDirection: 'column', overflowY: 'auto', zIndex: darkTheme.zOrder.drawer },
        native: { flex: 1, zIndex: darkTheme.zOrder.drawer },
      })
    )
  })

  it('closes on Escape (the back button on a phone) with `escapeKey`', () => {
    const onClose = vi.fn()
    renderThemed(ui({ onClose }))
    overlay.escape()
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'escapeKey')
  })

  it("closes on the screen reader's escape on a phone, and asks nothing with no `onClose`", () => {
    const onClose = vi.fn()
    const { rerender } = mount(ui({ onClose }))
    overlay.accessibilityEscape(platform.select({ web: 'modal', native: 'modal' }))
    expect(onClose).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    rerender(ui())
    expect(() => {
      overlay.escape()
      overlay.pressBackdrop()
    }).not.toThrow()
  })

  it('closes on a press of the backdrop, seen or not, and not on a press of its content', () => {
    const onClose = vi.fn()
    const { rerender } = mount(ui({ onClose }))
    platform.press('inside')
    expect(onClose).not.toHaveBeenCalled()
    overlay.pressBackdrop()
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'backdropClick')
    rerender(ui({ onClose, hasBackdrop: false }))
    overlay.pressBackdrop()
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it("keeps the focus in its content: the keyboard's on the web, the screen reader's on a phone", () => {
    renderThemed(ui())
    platform.select({
      web: () => expect(document.activeElement).toBe(screen.getByTestId('inside')),
      native: () => expect(platform.painted('modal')).toMatchObject({ flex: 1 }),
    })()
  })

  it('keeps its content mounted while closed, in place, on the web', () => {
    const { container } = renderThemed(
      ui({ isOpen: false, shouldKeepMounted: true, shouldUsePortal: false })
    )
    expect(container.contains(screen.queryByTestId('modal'))).toBe(
      platform.select({ web: true, native: false })
    )
  })

  it('locks the scroll of the page and hides it from the screen reader, on the web', () => {
    const { unmount } = renderThemed(ui())
    expect(document.body.style.overflow).toBe(platform.select({ web: 'hidden', native: '' }))
    unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('takes `style`, `className`, the aria attributes and the looks of theme.components.Modal', () => {
    const { tinted } = StyleSheet.create({ tinted: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Modal: { styleOverrides: { root: { padding: 4 } } } }
    )
    renderThemed(
      ui({ style: tinted, className: 'own', 'aria-label': 'Dialog' } as never),
      themes.dark
    )
    expect(platform.painted('modal')).toMatchObject({ padding: 4, opacity: 0.5 })
    expect(platform.hostProps('modal')['aria-label']).toBe('Dialog')
  })

  it("shares the page's manager of modals", () => {
    expect(typeof ModalManager).toBe('function')
  })
})

describe('useModal', () => {
  it('gives the root and the backdrop their props, with handlers of your own', () => {
    const onClose = vi.fn()
    const onKeyDown = vi.fn()
    const onClick = vi.fn()
    // Closed: a modal open on the web needs its root in the page.
    const { Probe, last } = probe(() => useModal({ isOpen: false, onClose }))
    renderThemed(<Probe />)
    const parts = last()!
    expect(parts.getRootProps({ onKeyDown })).toMatchObject({ role: 'presentation', onKeyDown })
    expect(parts.getBackdropProps()['aria-hidden']).toBe(true)
    const backdrop = parts.getBackdropProps({ onClick })
    ;(backdrop.onClick as (event: SyntheticEvent) => void)({} as SyntheticEvent)
    expect(onClick).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenCalledWith({}, 'backdropClick')
    expect(typeof parts.rootRef).toBe(platform.select({ web: 'function', native: 'object' }))
    expect(parts.portalRef(null)).toBeUndefined()
    expect(parts.isTopModal()).toBe(platform.select({ web: false, native: true }))
  })
})
