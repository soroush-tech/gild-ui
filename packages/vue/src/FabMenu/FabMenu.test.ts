import { Comment, Fragment, h, nextTick, ref, Text } from 'vue'
import { mount } from '@vue/test-utils'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, rulesOf, written } from '../testing/css'
import { FabMenu } from './FabMenu'
import { FabMenuItem } from './FabMenuItem'
import type { FabMenuDirection } from './FabMenu.types'

const actions = () => [
  h(FabMenuItem, { key: 'a' }, () => 'Copy'),
  h(FabMenuItem, { key: 'b' }, () => 'Share'),
]

const mountMenu = (props: Record<string, unknown> = {}, slots = {}) =>
  mountComponent(FabMenu, { 'aria-label': 'Actions', ...props }, { default: actions, ...slots })

const trigger = (wrapper: ReturnType<typeof mountMenu>) => wrapper.find('[aria-expanded]')
const list = (wrapper: ReturnType<typeof mountMenu>) => wrapper.find('[class*="FabMenuList"]')
const items = (wrapper: ReturnType<typeof mountMenu>) => wrapper.findAll('[data-fab-menu-item]')
const key = (wrapper: ReturnType<typeof mountMenu>, name: string) =>
  wrapper
    .find('[aria-expanded]')
    .element.parentElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
    )

describe('FabMenu', () => {
  describe('the trigger', () => {
    it('is a circular fab named by its aria-label, a disclosure with its actions closed', () => {
      const wrapper = mountMenu()
      const button = trigger(wrapper)
      expect(button.element.tagName).toBe('BUTTON')
      expect(button.attributes('aria-label')).toBe('Actions')
      expect(button.attributes('aria-expanded')).toBe('false')
      expect(button.attributes('aria-controls')).toBeUndefined()
      expect(rulesOf(button.element)).toContain('border-radius:50%')
      expect(button.find('svg').exists()).toBe(true)
    })

    it('is extended and named by its label, with its icon before it', () => {
      const wrapper = mountMenu({}, { label: () => 'Create' })
      const button = trigger(wrapper)
      expect(button.attributes('aria-label')).toBeUndefined()
      expect(button.find('[data-fab-label]').text()).toBe('Create')
      expect(button.find('svg').exists()).toBe(true)
      expect(rulesOf(button.element)).toContain('border-radius:9999px')
    })

    it('opens its actions on a press and says what they are, and closes them on another', async () => {
      const wrapper = mountMenu()
      await trigger(wrapper).trigger('click')
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('true')
      expect(trigger(wrapper).attributes('aria-controls')).toBe(list(wrapper).attributes('id'))
      const menu = wrapper.findComponent(FabMenu)
      expect(menu.emitted('open')).toHaveLength(1)
      expect(menu.emitted('update:isOpen')).toEqual([[true]])
      await trigger(wrapper).trigger('click')
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      expect(menu.emitted('close')).toHaveLength(1)
      expect(menu.emitted('update:isOpen')).toEqual([[true], [false]])
    })

    it('has icons of its own, turning to the close one while open', async () => {
      const wrapper = mountMenu(
        {},
        { icon: () => h('i', { 'data-open': '' }), closeIcon: () => h('i', { 'data-close': '' }) }
      )
      expect(wrapper.find('[data-open]').exists()).toBe(true)
      await trigger(wrapper).trigger('click')
      expect(wrapper.find('[data-close]').exists()).toBe(true)
      expect(wrapper.find('[data-open]').exists()).toBe(false)
    })

    it('is its owner when it is given isOpen, and can start open', async () => {
      const wrapper = mountMenu({ isOpen: false })
      await trigger(wrapper).trigger('click')
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      expect(trigger(mountMenu({ defaultOpen: true })).attributes('aria-expanded')).toBe('true')
    })

    it('follows v-model:isOpen', async () => {
      const isOpen = ref(false)
      const wrapper = mountThemed(() =>
        h(
          FabMenu,
          {
            'aria-label': 'Actions',
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          { default: actions }
        )
      )
      await wrapper.find('[aria-expanded]').trigger('click')
      expect(isOpen.value).toBe(true)
      expect(wrapper.find('[aria-expanded]').attributes('aria-expanded')).toBe('true')
    })
  })

  describe('the actions', () => {
    it('are the children of a fragment, and nothing that is not an element', () => {
      const wrapper = mountMenu(
        {},
        {
          default: () => [
            'text',
            h(Comment, null, 'v-if'),
            h(Text, null, 'words'),
            ['loose', h(FabMenuItem, () => 'One')],
            h(Fragment, null, [h(FabMenuItem, () => 'Two')]),
            ['a', 'b'].map((name) => h(FabMenuItem, { key: name }, () => name)),
          ],
        }
      )
      expect(items(wrapper).map((item) => item.text())).toEqual(['One', 'Two', 'a', 'b'])
    })

    it('run their listener, close the menu and return the focus to the trigger', async () => {
      const onClick = vi.fn()
      const wrapper = mountMenu(
        { defaultOpen: true },
        { default: () => [h(FabMenuItem, { onClick }, () => 'Copy')] }
      )
      await items(wrapper)[0].trigger('click')
      expect(onClick).toHaveBeenCalledOnce()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(trigger(wrapper).element)
    })

    it('close the menu with no listener of their own', async () => {
      const wrapper = mountMenu({ defaultOpen: true })
      await items(wrapper)[1].trigger('click')
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('are secondary extended fabs of the trigger size by default, and the color given', () => {
      const wrapper = mountMenu(
        { size: 'lg' },
        {
          default: () => [
            h(FabMenuItem, () => 'Copy'),
            h(FabMenuItem, { color: 'error' }, { default: () => 'Delete', icon: () => h('svg') }),
          ],
        }
      )
      const [copy, remove] = items(wrapper)
      expect(rulesOf(copy.element)).toContain('var(--gild-palette-secondary-main)')
      expect(rulesOf(copy.element)).toContain('height:var(--gild-avatar-lg)')
      expect(copy.find('[data-fab-label]').exists()).toBe(true)
      expect(rulesOf(remove.element)).toContain('var(--gild-palette-error-main)')
      expect(remove.find('svg').exists()).toBe(true)
    })

    it('must be in a menu', () => {
      const error = vi.spyOn(console, 'warn').mockImplementation(() => {})
      expect(() => mount(FabMenuItem, { slots: { default: () => 'Lost' } })).toThrow(
        'A FabMenuItem must be inside a FabMenu.'
      )
      error.mockRestore()
    })
  })

  describe('closing', () => {
    it('closes on Escape and returns the focus, and ignores it while closed', async () => {
      const wrapper = mountMenu()
      key(wrapper, 'Escape')
      await nextTick()
      expect(wrapper.findComponent(FabMenu).emitted('close')).toBeUndefined()
      await trigger(wrapper).trigger('click')
      key(wrapper, 'Escape')
      await nextTick()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(trigger(wrapper).element)
    })

    it('closes on a press anywhere but in it, and listens only while open', async () => {
      const remove = vi.spyOn(document, 'removeEventListener')
      const wrapper = mountMenu({ defaultOpen: true })
      trigger(wrapper).element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      await nextTick()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('true')
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      await nextTick()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      // The press put the focus where it went.
      expect(document.activeElement).not.toBe(trigger(wrapper).element)
      expect(remove).toHaveBeenCalledWith('pointerdown', expect.any(Function))
      remove.mockRestore()
    })
  })

  describe('the keys', () => {
    it('open it on ArrowUp and ArrowDown from the trigger, and not on others', async () => {
      const wrapper = mountMenu()
      key(wrapper, 'ArrowLeft')
      key(wrapper, 'Home')
      await nextTick()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      key(wrapper, 'ArrowDown')
      await nextTick()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('true')
    })

    it('walk the actions and the trigger as they are drawn, and leave other keys alone', async () => {
      const wrapper = mountMenu({ defaultOpen: true })
      const [copy, share] = items(wrapper).map((item) => item.element as HTMLElement)
      const button = trigger(wrapper).element as HTMLElement
      // Nothing of the menu has the focus: the key is not the menu's.
      expect(key(wrapper, 'ArrowUp')).toBe(true)
      button.focus()
      key(wrapper, 'ArrowUp')
      expect(document.activeElement).toBe(share)
      key(wrapper, 'Home')
      expect(document.activeElement).toBe(copy)
      key(wrapper, 'End')
      expect(document.activeElement).toBe(button)
      expect(key(wrapper, 'a')).toBe(true)
    })

    it('walk a row with the arrows of a row, the other way right to left', async () => {
      const wrapper = mountThemed(() =>
        h('div', { dir: 'rtl' }, [h(FabMenu, { direction: 'right' }, { default: actions })])
      )
      const button = wrapper.find('[aria-expanded]').element as HTMLElement
      // Room for the row on the trigger's end side, the window's left.
      button.getBoundingClientRect = () =>
        ({ left: 500, right: 540, top: 500, bottom: 540 }) as DOMRect
      await wrapper.find('[aria-expanded]').trigger('click')
      expect(rulesOf(wrapper.find('[class*="FabMenuList"]').element)).toContain(
        'flex-direction:row'
      )
      const [copy] = wrapper.findAll('[data-fab-menu-item]').map((item) => item.element)
      button.focus()
      button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
      expect(document.activeElement).toBe(copy)
    })
  })

  describe('the layout', () => {
    it('goes up from the trigger along its end edge, or as it is told', () => {
      expect(rulesOf(list(mountMenu()).element)).toContain('inset-inline-end:0')
      const down = rulesOf(list(mountMenu({ direction: 'down', align: 'start' })).element)
      expect(down).toContain('inset-inline-start:0')
      expect(down).toContain('top:calc(100% + var(--gild-space-1))')
    })

    it('makes a row too wide for its side a column, measured as it opens and on a resize', async () => {
      const wrapper = mountMenu({ direction: 'left' })
      const button = trigger(wrapper).element
      button.getBoundingClientRect = () =>
        ({ left: 0, right: 40, top: 500, bottom: 540 }) as DOMRect
      expect(rulesOf(list(wrapper).element)).toContain('flex-direction:row')
      await trigger(wrapper).trigger('click')
      await nextTick()
      const column = rulesOf(list(wrapper).element)
      expect(column).toContain('flex-direction:column')
      // The room toward the window's right, from the trigger's left edge, less the margin.
      expect(column).toMatch(/max-width:var\(--gild-value-\w+, \d+px\)/)
      expect(getComputedStyle(list(wrapper).element).maxWidth).toBe(`${window.innerWidth - 16}px`)
      button.getBoundingClientRect = () =>
        ({ left: 900, right: 940, top: 500, bottom: 540 }) as DOMRect
      window.dispatchEvent(new Event('resize'))
      await nextTick()
      expect(rulesOf(list(wrapper).element)).toContain('flex-direction:row')
      // The same layout measured again changes nothing.
      window.dispatchEvent(new Event('scroll'))
      await nextTick()
      expect(rulesOf(list(wrapper).element)).toContain('flex-direction:row')
      await trigger(wrapper).trigger('click')
      const remove = vi.spyOn(window, 'removeEventListener')
      wrapper.unmount()
      expect(remove).not.toHaveBeenCalledWith('resize', expect.any(Function))
      remove.mockRestore()
    })

    it('follows the room it has through CSS variables as the page scrolls, writing no rule for it', async () => {
      const wrapper = mountMenu({ align: 'end' })
      const button = trigger(wrapper).element
      const at = (top: number) => {
        button.getBoundingClientRect = () =>
          ({ left: 300, right: 340, top, bottom: top + 40 }) as DOMRect
      }
      const scrollHeight = vi
        .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
        .mockReturnValue(1000)
      at(400)
      await trigger(wrapper).trigger('click')
      await nextTick()
      const before = written()
      const classes = list(wrapper).classes()
      for (let step = 1; step <= 20; step += 1) {
        at(400 + step * 7)
        window.dispatchEvent(new Event('scroll'))
        await nextTick()
      }
      expect(written()).toEqual(before)
      expect(list(wrapper).classes()).toEqual(classes)
      // 540 above the trigger, less the margin and the step; from its right edge to the window's left.
      const drawn = getComputedStyle(list(wrapper).element)
      expect(drawn.maxHeight).toBe('516px')
      expect(drawn.maxWidth).toBe('324px')
      expect(drawn.overflowY).toBe('auto')
      scrollHeight.mockRestore()
      wrapper.unmount()
    })

    it('keeps the measured side as it closes, until another layout is asked for', async () => {
      const direction = ref<FabMenuDirection>('left')
      const wrapper = mountThemed(() =>
        h(FabMenu, { 'aria-label': 'Actions', direction: direction.value }, { default: actions })
      )
      trigger(wrapper).element.getBoundingClientRect = () =>
        ({ left: 0, right: 40, top: 500, bottom: 540 }) as DOMRect
      await trigger(wrapper).trigger('click')
      await nextTick()
      expect(rulesOf(list(wrapper).element)).toContain('flex-direction:column')
      // Closing, the actions leave from where they were, not from the side asked for.
      await trigger(wrapper).trigger('click')
      await nextTick()
      expect(trigger(wrapper).attributes('aria-expanded')).toBe('false')
      expect(rulesOf(list(wrapper).element)).toContain('flex-direction:column')
      direction.value = 'right'
      await nextTick()
      expect(rulesOf(list(wrapper).element)).toContain('flex-direction:row')
    })
  })

  describe('the theme and the overrides', () => {
    it('takes its defaults from the theme, an own prop winning', () => {
      const themes = defineThemes({ light: darkTheme }, {
        FabMenu: {
          defaultProps: { direction: 'down', align: 'start', color: 'secondary', size: 'sm' },
          styleOverrides: { root: { opacity: 0.5 }, list: { opacity: 0.25 } },
        },
      } satisfies ThemeComponents)
      const wrapper = mountThemed(
        () => h(FabMenu, { 'aria-label': 'Actions', align: 'end' }, { default: actions }),
        themes.light
      )
      const button = wrapper.find('[aria-expanded]')
      expect(rulesOf(button.element)).toContain('var(--gild-palette-secondary-main)')
      expect(rulesOf(button.element)).toContain('height:var(--gild-avatar-sm)')
      const listRules = rulesOf(wrapper.find('[class*="FabMenuList"]').element)
      expect(listRules).toContain('top:calc(100% + var(--gild-space-1))')
      expect(listRules).toContain('inset-inline-end:0')
      expect(listRules).toContain('opacity:0.25')
      expect(rulesOf(button.element.parentElement!)).toContain('opacity:0.5')
    })

    it('puts the style props, class and slots on the root, and the attributes on the trigger', () => {
      const sheet = StyleSheet.create({ own: { opacity: 0.5 }, list: { color: 'red' } })
      const wrapper = mountMenu({
        class: 'mine',
        style: sheet.own,
        m: 2,
        color: 'error',
        'data-testid': 'menu',
        slotProps: { root: { 'data-root': 'r' }, list: { style: sheet.list, className: 'listed' } },
      })
      const root = trigger(wrapper).element.parentElement!
      expect(root.classList).toContain('mine')
      expect(root.getAttribute('data-root')).toBe('r')
      expect(rulesOf(root)).toContain('opacity:0.5')
      expect(rulesOf(root)).toContain('margin:var(--gild-space-2)')
      expect(rulesOf(root)).toContain('position:relative')
      expect(trigger(wrapper).attributes('data-testid')).toBe('menu')
      expect(rulesOf(trigger(wrapper).element)).toContain('var(--gild-palette-error-main)')
      expect(list(wrapper).classes()).toContain('listed')
      expect(rulesOf(list(wrapper).element)).toContain('color:red')
    })
  })
})
