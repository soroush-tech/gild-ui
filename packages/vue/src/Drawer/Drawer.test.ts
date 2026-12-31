import { h, type Component, nextTick, reactive } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { installPopover } from '@gild-ui/shared/dom/installPopover'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Drawer, DrawerToggle } from '.'

// jsdom has no popover API: the stand-in fires `toggle` the way a real popover does.
let restorePopover = () => {}
beforeAll(() => {
  restorePopover = installPopover()
})
afterAll(() => restorePopover())
afterEach(() => {
  document.body.removeAttribute('style')
  vi.restoreAllMocks()
})

const panel = () => must(document.getElementById('nav'))
const inside = () => must(document.querySelector<HTMLButtonElement>('#inside'))
const content = () => h('button', { id: 'inside', type: 'button' }, 'inside')
const isShown = () => panel().hasAttribute('data-popover-open')

/** Every rule of an element's classes, nested ones (`:popover-open`, `::backdrop`, `@media`) too. */
const cssOf = (element: Element): string => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`[^{}]*\.${name}[^{}]*\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

/** Mounts a drawer with reactive props, which a test changes to re-render it. */
const mountDrawer = (initial: Record<string, unknown> = {}) => {
  const props = reactive<Record<string, unknown>>({ id: 'nav', ...initial })
  const wrapper = mountThemed(() => h(Drawer as Component, props, { default: content }))
  return { props, wrapper }
}

describe('Drawer', () => {
  describe('without JavaScript (the server-rendered markup)', () => {
    it('is an auto popover with the id its toggle names, content always in the page', () => {
      mountDrawer()
      expect(panel().getAttribute('popover')).toBe('auto')
      expect(panel().contains(inside())).toBe(true)
    })

    // FAILS until the shared `buttonShouldForwardProp` forwards Vue's attribute names: it filters
    // with React's list (`popoverTarget`), so Vue's `Button` drops `popovertarget`.
    it('has a toggle button that targets it through popovertarget', () => {
      const button = mountComponent(
        DrawerToggle,
        { drawer: 'nav' },
        { default: () => 'Menu' }
      ).find('button')
      expect(button.attributes()).toMatchObject({
        popovertarget: 'nav',
        popovertargetaction: 'toggle',
      })
      expect(button.text()).toBe('Menu')
    })

    // FAILS until the shared `buttonShouldForwardProp` forwards Vue's attribute names: it filters
    // with React's list (`popoverTarget`), so Vue's `Button` drops `popovertarget`.
    it('can be a button that only closes it, with the props of a Button', () => {
      const button = mountComponent(DrawerToggle, {
        drawer: 'nav',
        action: 'hide',
        variant: 'outlined',
        'aria-label': 'Close',
      }).find('button')
      expect(button.attributes('popovertargetaction')).toBe('hide')
      expect(button.attributes('aria-label')).toBe('Close')
    })

    it('pins to the left edge by default, full height, over a transparent frame', () => {
      mountDrawer()
      const rules = cssOf(panel())
      expect(rules).toContain('position:fixed')
      expect(rules).toContain('height:100%')
      expect(rules).toContain('background:transparent')
      expect(rules).toMatch(
        /animation-name:keyframes-\w+;animation-duration:225ms;animation-timing-function:ease-out;/
      )
    })

    it('pins to another edge and slides for its own time', () => {
      mountDrawer({ anchor: 'bottom', transitionDuration: 100 })
      const rules = cssOf(panel())
      expect(rules).toContain('width:100%')
      expect(rules).toMatch(
        /animation-name:keyframes-\w+;animation-duration:100ms;animation-timing-function:ease-out;/
      )
    })

    it('draws its surface with Paper at the elevation', () => {
      mountDrawer({ elevation: 4 })
      expect(rulesOf(must(panel().firstElementChild))).toContain('box-shadow:var(--gild-shadows-4)')
    })

    it('dims the page with the backdrop token, or not at all', () => {
      mountDrawer()
      expect(cssOf(panel())).toMatch(
        /::backdrop\{background-color:var\(--gild-background-backdrop\);\}/
      )
      document.body.innerHTML = ''
      mountDrawer({ hasBackdrop: false })
      expect(cssOf(panel())).toMatch(/::backdrop\{background-color:transparent;\}/)
    })

    it('takes a class, a style, its attributes and the theme', () => {
      const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
      const themes = defineThemes(
        { light: darkTheme },
        { Drawer: { styleOverrides: { root: { color: 'red' } } } }
      )
      mountComponent(
        Drawer,
        { id: 'nav', class: 'mine', style: sheet.own, 'aria-label': 'Navigation' },
        { default: content },
        themes.light
      )
      expect(panel().classList).toContain('mine')
      expect(panel().getAttribute('aria-label')).toBe('Navigation')
      const rules = rulesOf(panel())
      expect(rules).toContain('opacity:0.5')
      expect(rules).toContain('color:red')
    })
  })

  describe('with JavaScript', () => {
    it('opens and closes from isOpen without reporting its own close', async () => {
      const onClose = vi.fn()
      const { props } = mountDrawer({ isOpen: true, onClose })
      expect(isShown()).toBe(true)
      props.isOpen = false
      await nextTick()
      expect(isShown()).toBe(false)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('does nothing when isOpen matches the open state', () => {
      const hide = vi.spyOn(HTMLElement.prototype, 'hidePopover')
      mountDrawer({ isOpen: false })
      expect(hide).not.toHaveBeenCalled()
    })

    // FAILS until the shared `buttonShouldForwardProp` forwards Vue's attribute names: it filters
    // with React's list (`popoverTarget`), so Vue's `Button` drops `popovertarget`.
    it('opens from its toggle button', () => {
      mountThemed(() => [
        h(DrawerToggle, { drawer: 'nav' }, { default: () => 'Menu' }),
        h(Drawer, { id: 'nav' }, { default: content }),
      ])
      must(document.querySelector<HTMLElement>('[popovertarget="nav"]')).click()
      expect(isShown()).toBe(true)
    })

    it('reports a close by Escape as escapeKey and any other as dismiss, for v-model:isOpen', async () => {
      const onClose = vi.fn()
      const onUpdate = vi.fn()
      mountDrawer({ onClose, 'onUpdate:isOpen': onUpdate })
      panel().showPopover()
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'escapeKey')
      panel().showPopover()
      panel().hidePopover()
      expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'dismiss')
      expect(onUpdate).toHaveBeenCalledWith(false)
    })

    it('moves focus in and locks scroll while open, and undoes both on close', async () => {
      mountDrawer()
      panel().showPopover()
      await nextTick()
      await nextTick()
      expect(document.activeElement).toBe(inside())
      expect(document.body.style.overflow).toBe('hidden')
      panel().hidePopover()
      await nextTick()
      expect(document.body.style.overflow).toBe('')
    })

    it('leaves scroll alone when shouldLockScroll is false', async () => {
      mountDrawer({ shouldLockScroll: false })
      panel().showPopover()
      await nextTick()
      expect(document.body.style.overflow).toBe('')
    })

    it('unlocks the scroll and stops listening when it unmounts open', async () => {
      const onClose = vi.fn()
      const { wrapper } = mountDrawer({ onClose })
      const element = panel()
      element.showPopover()
      await nextTick()
      wrapper.unmount()
      expect(document.body.style.overflow).toBe('')
      element.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }))
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('without the Popover API (jsdom, older browsers)', () => {
    it('stays closed from isOpen instead of throwing', () => {
      restorePopover()
      try {
        expect(() => mountDrawer({ isOpen: true })).not.toThrow()
        expect(document.body.style.overflow).toBe('')
      } finally {
        restorePopover = installPopover()
      }
    })

    it('hides the panel where the browser cannot, instead of covering the page', () => {
      mountDrawer()
      const { css } = getStyleCache().extract()
      const name = Array.from(panel().classList).find((entry) =>
        css.includes(`${entry}{display:none;}`)
      )
      expect(css).toContain(`@supports not selector(:popover-open){.${name}{display:none;}}`)
    })
  })
})
