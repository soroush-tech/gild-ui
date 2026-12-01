import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { baseTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, ThemeProvider, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Modal } from './Modal'

const sheet = StyleSheet.create({ own: { color: 'red' } })

const content = () =>
  h('div', { class: 'content' }, [
    h('button', { id: 'first' }, 'first'),
    h('button', { id: 'last' }, 'last'),
  ])
const root = () => document.body.querySelector<HTMLElement>('[role="presentation"]')

/** Opens a modal over a page with a trigger, which has focus. */
const open = (props: Record<string, unknown> = {}, slot = content) => {
  const trigger = document.createElement('button')
  trigger.id = 'trigger'
  document.body.append(trigger)
  trigger.focus()
  const wrapper = mountComponent(Modal, { isOpen: true, ...props }, { default: slot })
  return { wrapper, trigger }
}

const key = (target: Element, init: KeyboardEventInit) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }))

describe('Modal', () => {
  describe('markup', () => {
    it('renders nothing while closed', () => {
      mountComponent(Modal, { isOpen: false }, { default: content })
      expect(root()).toBeNull()
    })

    it('portals the content into the body, with a backdrop and a focus trap', () => {
      const { wrapper } = open()
      const element = root()
      expect(element?.parentElement).toBe(document.body)
      expect(wrapper.find('.content').exists()).toBe(false)
      const [backdrop, trap] = Array.from(element?.children ?? [])
      expect(backdrop.getAttribute('aria-hidden')).toBe('true')
      expect(rulesOf(backdrop)).toContain('background-color:var(--soroush-background-backdrop)')
      expect(rulesOf(backdrop)).toContain('pointer-events:none')
      expect(trap.getAttribute('tabindex')).toBe('-1')
      expect(trap.querySelector('.content')).not.toBeNull()
    })

    it('has no backdrop without hasBackdrop', () => {
      open({ hasBackdrop: false })
      expect(root()?.children).toHaveLength(1)
    })

    it('renders in place without a portal', () => {
      const { wrapper } = open({ shouldUsePortal: false })
      expect(wrapper.find('[role="presentation"]').exists()).toBe(true)
      expect(root()?.parentElement).not.toBe(document.body)
    })

    it('portals into a container', () => {
      const container = document.createElement('section')
      document.body.append(container)
      open({ portalContainer: container })
      expect(root()?.parentElement).toBe(container)
    })

    it('portals into the container a function gives', () => {
      const container = document.createElement('section')
      document.body.append(container)
      open({ portalContainer: () => container })
      expect(root()?.parentElement).toBe(container)
    })

    it('portals into the body when there is no container', () => {
      open({ portalContainer: () => null })
      expect(root()?.parentElement).toBe(document.body)
    })

    it('portals into the body when the container is null', () => {
      open({ portalContainer: null })
      expect(root()?.parentElement).toBe(document.body)
    })

    it('keeps the content mounted while closed, hidden from assistive technology', async () => {
      const isOpen = ref(true)
      mountThemed(() =>
        h(Modal, { isOpen: isOpen.value, shouldKeepMounted: true }, { default: content })
      )
      expect(root()?.getAttribute('aria-hidden')).toBeNull()
      isOpen.value = false
      await nextTick()
      expect(root()?.getAttribute('aria-hidden')).toBe('true')
      isOpen.value = true
      await nextTick()
      expect(root()?.getAttribute('aria-hidden')).toBeNull()
    })

    it('carries the theme of a nested provider into the portal', () => {
      mountThemed(() =>
        h(ThemeProvider, { theme: baseTheme }, () =>
          h(Modal, { isOpen: true }, { default: content })
        )
      )
      // The wrapper of the nested provider, repeated around the content that went to the body.
      expect(root()?.parentElement?.classList).toContain('soroush-scope')
    })
  })

  describe('look', () => {
    it('is fixed over the page, centering its content', () => {
      open()
      const rules = rulesOf(must(root()))
      expect(rules).toContain('position:fixed')
      expect(rules).toContain('inset:0')
      expect(rules).toContain('z-index:var(--soroush-z-order-modal)')
      expect(rules).toContain('align-items:center')
    })

    it('scrolls the root with scroll body, on the layer it is given', () => {
      open({ scroll: 'body', layer: 'tooltip' })
      const rules = rulesOf(must(root()))
      expect(rules).toContain('overflow-y:auto')
      expect(rules).not.toContain('align-items:center')
      expect(rules).toContain('z-index:var(--soroush-z-order-tooltip)')
    })

    it('merges style and slotProps.root', () => {
      open({
        style: sheet.own,
        slotProps: { root: { className: 'mine', 'aria-label': 'dialog', 'data-slot': 'root' } },
      })
      const element = must(root())
      expect(element.classList).toContain('mine')
      expect(element.getAttribute('aria-label')).toBe('dialog')
      expect(element.getAttribute('data-slot')).toBe('root')
      expect(rulesOf(element)).toContain('color:red')
    })

    it('is styled by theme.components.Modal, Backdrop and FocusTrap', () => {
      const themes = defineThemes({ light: baseTheme }, {
        Modal: { styleOverrides: { root: { opacity: 0.9 } } },
        Backdrop: { styleOverrides: { root: { opacity: 0.8 } } },
        FocusTrap: { styleOverrides: { root: { opacity: 0.7 } } },
      } satisfies ThemeComponents)
      mountComponent(Modal, { isOpen: true }, { default: content }, themes.light)
      const element = must(root())
      expect(rulesOf(element)).toContain('opacity:0.9')
      expect(rulesOf(element.children[0])).toContain('opacity:0.8')
      expect(rulesOf(element.children[1])).toContain('opacity:0.7')
    })
  })

  describe('closing', () => {
    it('emits close with escapeKey, and update:isOpen, on Escape', () => {
      const onClose = vi.fn()
      const onUpdate = vi.fn()
      open({ onClose, 'onUpdate:isOpen': onUpdate })
      key(must(document.getElementById('first')), { key: 'Escape' })
      expect(onClose).toHaveBeenCalledOnce()
      expect(onClose.mock.calls[0][0]).toBeInstanceOf(KeyboardEvent)
      expect(onClose.mock.calls[0][1]).toBe('escapeKey')
      expect(onUpdate).toHaveBeenCalledWith(false)
    })

    it('ignores the other keys, and Escape while an IME is composing', () => {
      const onClose = vi.fn()
      open({ onClose })
      key(must(document.getElementById('first')), { key: 'a' })
      key(must(document.getElementById('first')), { key: 'Escape', isComposing: true })
      expect(onClose).not.toHaveBeenCalled()
    })

    it('keeps the Escape from reaching the page', () => {
      const onPage = vi.fn()
      document.body.addEventListener('keydown', onPage)
      open({ onClose: vi.fn() })
      key(must(document.getElementById('first')), { key: 'Escape' })
      expect(onPage).not.toHaveBeenCalled()
      document.body.removeEventListener('keydown', onPage)
    })

    it('closes only the top modal on Escape', () => {
      const first = vi.fn()
      const second = vi.fn()
      mountThemed(() => [
        h(Modal, { isOpen: true, onClose: first }, { default: () => h('button', { id: 'a' }) }),
        h(Modal, { isOpen: true, onClose: second }, { default: () => h('button', { id: 'b' }) }),
      ])
      const [bottom, top] = Array.from(document.body.querySelectorAll('[role="presentation"]'))
      key(bottom, { key: 'Escape' })
      expect(first).not.toHaveBeenCalled()
      key(top, { key: 'Escape' })
      expect(second).toHaveBeenCalledOnce()
    })

    it('closes on a click on the backdrop, not on the content', () => {
      const onClose = vi.fn()
      const onUpdate = vi.fn()
      open({ onClose, 'onUpdate:isOpen': onUpdate })
      must(document.querySelector<HTMLElement>('.content')).click()
      expect(onClose).not.toHaveBeenCalled()
      must(root()).click()
      expect(onClose).toHaveBeenCalledOnce()
      expect(onClose.mock.calls[0][1]).toBe('backdropClick')
      expect(onUpdate).toHaveBeenCalledWith(false)
    })

    it('supports v-model:isOpen', async () => {
      const isOpen = ref(true)
      mountThemed(() =>
        h(
          Modal,
          { isOpen: isOpen.value, 'onUpdate:isOpen': (value: boolean) => (isOpen.value = value) },
          { default: content }
        )
      )
      expect(root()).not.toBeNull()
      key(must(document.getElementById('first')), { key: 'Escape' })
      await nextTick()
      expect(isOpen.value).toBe(false)
      expect(root()).toBeNull()
    })

    it('does not close by itself when there is nobody listening', () => {
      open()
      expect(() => must(root()).click()).not.toThrow()
      expect(root()).not.toBeNull()
    })
  })

  describe('focus', () => {
    it('moves focus to the first focusable element, and gives it back when it closes', async () => {
      const isOpen = ref(false)
      const trigger = document.createElement('button')
      document.body.append(trigger)
      mountThemed(() => h(Modal, { isOpen: isOpen.value }, { default: content }), baseTheme)
      trigger.focus()
      isOpen.value = true
      await nextTick()
      expect(document.activeElement?.id).toBe('first')
      isOpen.value = false
      await nextTick()
      expect(document.activeElement).toBe(trigger)
    })

    it('focuses the trap itself when there is nothing to focus', () => {
      open({}, () => h('p', 'text'))
      expect(document.activeElement).toBe(root()?.children[1])
    })

    it('leaves focus alone without shouldAutoFocus', () => {
      const { trigger } = open({ shouldAutoFocus: false })
      expect(document.activeElement).toBe(trigger)
    })

    it('does not give focus back without shouldRestoreFocus', async () => {
      const isOpen = ref(true)
      const trigger = document.createElement('button')
      document.body.append(trigger)
      trigger.focus()
      mountThemed(() =>
        h(Modal, { isOpen: isOpen.value, shouldRestoreFocus: false }, { default: content })
      )
      isOpen.value = false
      await nextTick()
      expect(document.activeElement).not.toBe(trigger)
    })

    it('does not give focus back to an element that cannot take it', async () => {
      const isOpen = ref(false)
      const graphic = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      graphic.setAttribute('tabindex', '0')
      document.body.append(graphic)
      mountThemed(() => h(Modal, { isOpen: isOpen.value }, { default: content }))
      graphic.focus()
      isOpen.value = true
      await nextTick()
      isOpen.value = false
      await nextTick()
      expect(document.activeElement).not.toBe(graphic)
    })

    it('pulls focus back when it escapes', () => {
      const { trigger } = open()
      trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
      expect(document.activeElement?.id).toBe('first')
      document.dispatchEvent(new FocusEvent('focusin'))
      expect(document.activeElement?.id).toBe('first')
    })

    it('lets focus move inside', () => {
      open()
      const last = must(document.getElementById('last'))
      last.focus()
      last.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
      expect(document.activeElement).toBe(last)
    })

    it('lets focus go without shouldEnforceFocus', () => {
      const { trigger } = open({ shouldEnforceFocus: false })
      trigger.focus()
      trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
      expect(document.activeElement).toBe(trigger)
    })

    it('cycles Tab and Shift+Tab at the ends', () => {
      open()
      const first = must(document.getElementById('first'))
      const last = must(document.getElementById('last'))
      last.focus()
      expect(key(last, { key: 'Tab' })).toBe(false)
      expect(document.activeElement).toBe(first)
      expect(key(first, { key: 'Tab', shiftKey: true })).toBe(false)
      expect(document.activeElement).toBe(last)
    })

    it('lets Tab move inside, and ignores the other keys', () => {
      open()
      const first = must(document.getElementById('first'))
      const last = must(document.getElementById('last'))
      first.focus()
      expect(key(first, { key: 'Tab' })).toBe(true)
      last.focus()
      expect(key(last, { key: 'Tab', shiftKey: true })).toBe(true)
      expect(key(first, { key: 'a' })).toBe(true)
    })

    it('keeps Tab inside when there is nothing to focus', () => {
      open({}, () => h('p', 'text'))
      expect(key(must(root()?.children[1]), { key: 'Tab' })).toBe(false)
    })

    it('does not cycle without shouldTrapFocus', () => {
      open({ shouldTrapFocus: false })
      const last = must(document.getElementById('last'))
      last.focus()
      expect(key(last, { key: 'Tab' })).toBe(true)
    })

    it('skips the elements taken out of the tab order', () => {
      open({}, () =>
        h('div', [
          h('button', { id: 'first' }),
          h('button', { id: 'skipped', tabindex: -1 }),
          h('button', { id: 'last' }),
        ])
      )
      const last = must(document.getElementById('last'))
      last.focus()
      key(last, { key: 'Tab' })
      expect(document.activeElement?.id).toBe('first')
    })
  })

  describe('the page behind', () => {
    it('hides the page from assistive technology and locks its scroll while open', async () => {
      const page = document.createElement('main')
      document.body.append(page)
      const isOpen = ref(true)
      mountThemed(() => h(Modal, { isOpen: isOpen.value }, { default: content }))
      expect(page.getAttribute('aria-hidden')).toBe('true')
      expect(document.body.style.overflow).toBe('hidden')
      expect(root()?.getAttribute('aria-hidden')).toBeNull()
      isOpen.value = false
      await nextTick()
      expect(page.getAttribute('aria-hidden')).toBeNull()
      expect(document.body.style.overflow).toBe('')
    })

    it('leaves the page alone with disableAriaHidden and shouldLockScroll off', () => {
      const page = document.createElement('main')
      document.body.append(page)
      open({ disableAriaHidden: true, shouldLockScroll: false })
      expect(page.getAttribute('aria-hidden')).toBeNull()
      expect(document.body.style.overflow).toBe('')
    })

    it('lets go of the page when it is removed while open', () => {
      const page = document.createElement('main')
      document.body.append(page)
      const { wrapper } = open()
      expect(document.body.style.overflow).toBe('hidden')
      wrapper.unmount()
      expect(document.body.style.overflow).toBe('')
      expect(page.getAttribute('aria-hidden')).toBeNull()
    })

    it('registers again when its container changes', async () => {
      const container = document.createElement('section')
      document.body.append(container)
      const target = ref<HTMLElement | null>(null)
      mountThemed(() =>
        h(Modal, { isOpen: true, portalContainer: target.value }, { default: content })
      )
      expect(document.body.style.overflow).toBe('hidden')
      target.value = container
      await nextTick()
      expect(root()?.parentElement).toBe(container)
      expect(container.style.overflow).toBe('hidden')
      expect(document.body.style.overflow).toBe('')
    })
  })

  it('works as a component of an app', () => {
    const App = defineComponent(
      () => () =>
        h(ThemeProvider, { theme: baseTheme }, () => h(Modal, { isOpen: true }, () => 'text'))
    )
    mount(App, { attachTo: document.body })
    expect(root()?.textContent).toBe('text')
  })
})
