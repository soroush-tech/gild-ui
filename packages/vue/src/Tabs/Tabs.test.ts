import { Fragment, defineComponent, h, nextTick, ref, type VNodeChild } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountThemed, must, rulesOf, written } from '../testing/css'
import { Tab, TabContext, TabList, TabPanel, TabScrollButton, Tabs } from '.'
import { selectionOf } from './TabsContext'

const sheet = StyleSheet.create({ mark: { opacity: 0.5 } })

const settle = async () => {
  await nextTick()
  await nextTick()
}
const tabs = () => [...document.querySelectorAll<HTMLElement>('[data-tab]')]
const tab = (label: string) => must(tabs().find((element) => element.textContent?.trim() === label))
const list = () => must(document.querySelector<HTMLElement>('[role="tablist"]'))
const key = (target: Element, name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}
const mouse = (target: Element, type: string, button: number) => {
  const event = new MouseEvent(type, { button, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}
const abc = () => [
  h(Tab, { value: 'a', label: 'A' }),
  h(Tab, { value: 'b', label: 'B', disabled: true }),
  h(Tab, { value: 'c', label: 'C' }),
]

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Tabs', () => {
  it('is a tablist of tabs, the selected one alone in the tab order', () => {
    mountThemed(() =>
      h(Tabs, { defaultValue: 'a', 'aria-label': 'Sections', id: 'row', m: 2 }, abc)
    )
    expect(list().getAttribute('aria-label')).toBe('Sections')
    expect(list().id).toBe('row')
    expect(list().getAttribute('aria-orientation')).toBe('horizontal')
    expect(tab('A').getAttribute('aria-selected')).toBe('true')
    expect(tab('A').getAttribute('tabindex')).toBe('0')
    expect(tab('C').getAttribute('tabindex')).toBe('-1')
    expect(tab('B').getAttribute('aria-disabled')).toBe('true')
    expect(tab('A').getAttribute('aria-controls')).toBeNull()
    expect(must(list().parentElement).className).toContain('gild-Tabs')
  })

  it('chooses a tab on a click, telling `change` and `v-model`, and keeps its own choice', async () => {
    const onChange = vi.fn()
    const onUpdate = vi.fn()
    const onClick = vi.fn()
    mountThemed(() =>
      h(Tabs, { onChange, 'onUpdate:modelValue': onUpdate }, () => [
        h(Tab, { value: 'a', label: 'A', onClick }),
        h(Tab, { value: 'b', label: 'B', disabled: true }),
      ])
    )
    tab('A').click()
    await settle()
    expect(onClick).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith('a')
    expect(onUpdate).toHaveBeenCalledWith('a')
    expect(tab('A').getAttribute('aria-selected')).toBe('true')
    tab('B').click()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('shows what `v-model` holds, `null` for none', async () => {
    const value = ref<string | null>('c')
    mountThemed(() => h(Tabs, { modelValue: value.value }, abc))
    expect(tab('C').getAttribute('aria-selected')).toBe('true')
    value.value = null
    await settle()
    expect(tabs().every((element) => element.getAttribute('aria-selected') === 'false')).toBe(true)
    // The first enabled tab stays in the tab order.
    expect(tab('A').getAttribute('tabindex')).toBe('0')
  })

  it('takes the owner value first: `v-model`, then `value`, then its own', () => {
    expect(selectionOf({ modelValue: 'm', value: 'v' }, 'o')).toBe('m')
    expect(selectionOf({ value: null }, 'o')).toBeNull()
    expect(selectionOf({}, 'o')).toBe('o')
  })

  it('moves focus with the arrows, Home and End, past disabled tabs and round the ends', () => {
    mountThemed(() => h(Tabs, { defaultValue: 'a' }, abc))
    tab('A').focus()
    expect(key(tab('A'), 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(tab('C'))
    key(tab('C'), 'ArrowRight')
    expect(document.activeElement).toBe(tab('A'))
    key(tab('A'), 'End')
    expect(document.activeElement).toBe(tab('C'))
    key(tab('C'), 'Home')
    expect(document.activeElement).toBe(tab('A'))
    expect(key(tab('A'), 'x').defaultPrevented).toBe(false)
  })

  it('moves down a column with Up and Down, and selects as focus moves when asked', async () => {
    const onChange = vi.fn()
    mountThemed(() =>
      h(Tabs, { orientation: 'vertical', shouldSelectOnFocus: true, onChange }, abc)
    )
    expect(list().getAttribute('aria-orientation')).toBe('vertical')
    tab('A').focus()
    expect(onChange).toHaveBeenCalledWith('a')
    await settle()
    key(tab('A'), 'ArrowDown')
    expect(document.activeElement).toBe(tab('C'))
    expect(onChange).toHaveBeenLastCalledWith('c')
    await settle()
    tab('C').dispatchEvent(new FocusEvent('focus'))
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('is a navigation with `as="nav"`: links marked `aria-current`, no keys of its own', () => {
    mountThemed(() =>
      h(Tabs, { as: 'nav', value: 'b', 'aria-label': 'Pages', id: 'pages' }, () => [
        h(Tab, { value: 'a', label: 'A', href: '/a' }),
        h(Tab, { value: 'b', label: 'B', href: '/b' }),
      ])
    )
    const nav = must(document.querySelector('nav'))
    expect(nav.getAttribute('aria-label')).toBe('Pages')
    expect(nav.id).toBe('pages')
    expect(document.querySelector('[role="tablist"]')).toBeNull()
    expect(tab('B').localName).toBe('a')
    expect(tab('B').getAttribute('aria-current')).toBe('page')
    expect(tab('A').getAttribute('aria-current')).toBeNull()
    expect(key(tab('A'), 'ArrowRight').defaultPrevented).toBe(false)
  })

  it('reads its tabs from fragments, template props and text, counting positions as React does', () => {
    mountThemed(() =>
      h(Tabs, { defaultValue: 2 }, () => [
        // A child that renders nothing (`v-if`) is a comment, and is no position.
        null,
        'text',
        h(Fragment, null, [h(Tab, { label: 'One' }), false, 'raw'] as never),
        h(Tab, { label: 'Two', 'close-label': 'Close' }),
      ])
    )
    expect(tab('One').closest('[data-tab-value]')?.getAttribute('data-tab-value')).toBe('1')
    expect(tab('Two').closest('[data-tab-value]')?.getAttribute('data-tab-value')).toBe('3')
    expect(tab('Two').getAttribute('aria-selected')).toBe('false')
    expect(tab('Two').getAttribute('aria-keyshortcuts')).toBe('Delete')
  })

  it('counts what is not one of its tabs - its own content - at the first position', () => {
    mountThemed(() => h(Tabs, null, { startContent: () => h(Tab, { label: 'Lone' }) }))
    expect(tab('Lone').closest('[data-tab-value]')?.getAttribute('data-tab-value')).toBe('0')
  })

  it('draws a row without tabs', () => {
    mountThemed(() => h(Tabs, { 'aria-label': 'Empty' }))
    expect(list().children).toHaveLength(1)
  })

  it("draws the row's own content, the look and the slots' overrides", () => {
    mountThemed(() =>
      h(
        Tabs,
        {
          defaultValue: 'a',
          variant: 'tonal',
          bg: 'paper',
          class: 'mine',
          style: sheet.mark,
          slotProps: { root: { className: 'root' }, startContent: { 'data-slot': 'start' } },
        },
        {
          default: abc,
          startContent: () => h('span', { id: 'start' }, 'S'),
          endContent: () => h('span', { id: 'end' }, 'E'),
        }
      )
    )
    const root = must(list().parentElement)
    expect(root.classList.contains('mine')).toBe(true)
    expect(root.classList.contains('root')).toBe(true)
    expect(rulesOf(root)).toContain('opacity:0.5')
    expect(must(document.querySelector('#start')).parentElement?.dataset.slot).toBe('start')
    expect(document.querySelector('#end')).not.toBeNull()
    // The tonal look has no indicator.
    expect(document.querySelector('[class*="TabsIndicator"]')).toBeNull()
  })

  it('lays the indicator under the selected tab, and hides it with none selected', async () => {
    const value = ref<string | null>('c')
    const wrapper = mountThemed(() => h(Tabs, { value: value.value }, abc))
    const indicator = must(document.querySelector<HTMLElement>('[class*="TabsIndicator"]'))
    expect(indicator.style.display).toBe('block')
    value.value = null
    await settle()
    expect(indicator.style.display).toBe('none')
    wrapper.unmount()
  })

  describe('the indicator', () => {
    const measure = (
      offsets: Partial<Record<'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight', number>>
    ) => {
      for (const [name, value] of Object.entries(offsets)) {
        vi.spyOn(HTMLElement.prototype, name as 'offsetLeft', 'get').mockReturnValue(value)
      }
    }
    afterEach(() => {
      vi.restoreAllMocks()
      document.documentElement.removeAttribute('dir')
    })
    const indicator = () => must(document.querySelector<HTMLElement>('[class*="TabsIndicator"]'))
    // The stretch of the list it covers, from its computed transform: its box is one pixel long at
    // the start edge, scaled about its middle and shifted (the other way, right to left).
    const stretch = (isRtl = false) => {
      const [, axis, shift, scale] = must(
        /^translate([XY])\((-?[\d.]+)px\) scale[XY]\(([\d.]+)\)$/.exec(
          getComputedStyle(indicator()).transform
        )
      )
      const along = Number(shift) * (isRtl && axis === 'X' ? -1 : 1)
      return { start: along - (Number(scale) - 1) / 2, length: Number(scale) }
    }

    it('covers the selected tab of a row, where inset-inline-start and width put it', () => {
      measure({ offsetLeft: 40, offsetWidth: 90 })
      mountThemed(() => h(Tabs, { value: 'c' }, abc))
      expect(getComputedStyle(indicator()).transform).toBe('translateX(84.5px) scaleX(90)')
      expect(stretch()).toEqual({ start: 40, length: 90 })
    })

    it('counts from the right edge of the list in a right-to-left page', () => {
      measure({ offsetLeft: 40, offsetWidth: 90 })
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300)
      document.documentElement.dir = 'rtl'
      mountThemed(() => h(Tabs, { value: 'c' }, abc))
      expect(stretch(true)).toEqual({ start: 170, length: 90 })
    })

    it('covers the selected tab of a column, where top and height put it', () => {
      measure({ offsetTop: 30, offsetHeight: 24 })
      mountThemed(() => h(Tabs, { value: 'c', orientation: 'vertical' }, abc))
      expect(getComputedStyle(indicator()).transform).toBe('translateY(41.5px) scaleY(24)')
      expect(stretch()).toEqual({ start: 30, length: 24 })
    })

    it('moves by a transform alone, through two live values and no new rule', async () => {
      measure({ offsetLeft: 10, offsetWidth: 50 })
      const tabsRef = ref<{ updateIndicator: () => void } | null>(null)
      mountThemed(() => h(Tabs, { ref: tabsRef, value: 'a' }, abc))
      await settle()
      expect(rulesOf(indicator())).toContain('transition:transform 150ms ease;')
      expect(rulesOf(indicator())).not.toMatch(/transition:[^;]*(left|width|top|height)/)
      const className = indicator().className
      const before = written()
      for (let step = 1; step <= 20; step += 1) {
        measure({ offsetLeft: 10 + step * 7, offsetWidth: 50 + step })
        must(tabsRef.value).updateIndicator()
      }
      expect(stretch()).toEqual({ start: 150, length: 70 })
      expect(indicator().className).toBe(className)
      expect(written()).toEqual(before)
      expect([...indicator().style].filter((name) => name.startsWith('--'))).toEqual([
        expect.stringMatching(/^--gild-value-/),
        expect.stringMatching(/^--gild-value-/),
      ])
    })
  })

  it("exposes `updateIndicator` and `updateOverflow`, the web's `action`", async () => {
    const tabsRef = ref<{ updateIndicator: () => void; updateOverflow: () => void } | null>(null)
    mountThemed(() => h(Tabs, { ref: tabsRef, value: 'a', overflowBehavior: 'menu' }, abc))
    await settle()
    expect(() => tabsRef.value?.updateIndicator()).not.toThrow()
    expect(() => tabsRef.value?.updateOverflow()).not.toThrow()
    mountThemed(() => h(Tabs, { ref: tabsRef, value: 'a', variant: 'boxed' }, abc))
    await settle()
    expect(() => tabsRef.value?.updateIndicator()).not.toThrow()
    expect(() => tabsRef.value?.updateOverflow()).not.toThrow()
  })

  it("takes the theme's defaults for itself and its tabs", () => {
    const theme = defineThemes({ dark: darkTheme }, {
      Tabs: { defaultProps: { variant: 'boxed', size: 'sm', color: 'error', hasDivider: true } },
      Tab: { defaultProps: { color: 'secondary', size: 'lg', isWrapped: true } },
    } as const).dark
    mountThemed(() => h(Tabs, { defaultValue: 'a' }, abc), theme)
    expect(rulesOf(tab('A'))).toContain('white-space:normal')
    // Boxed, the selected tab is outlined; its label keeps the text color.
    expect(rulesOf(must(tab('A').parentElement))).not.toContain('solid transparent')
    expect(rulesOf(tab('A'))).toContain('color:var(--gild-text-primary)')
  })
})

describe('Tab', () => {
  it('throws outside Tabs', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountThemed(() => h(Tab, { label: 'A' }))).toThrow('A Tab must be inside Tabs.')
  })

  it('places its icon on each side of the label', () => {
    const icon = () => h('i', { id: 'icon' })
    for (const iconPosition of ['top', 'start', 'end', 'bottom'] as const) {
      const wrapper = mountThemed(() =>
        h(Tabs, null, () => h(Tab, { label: 'A', iconPosition }, { icon }))
      )
      const label = tab('A')
      const isFirst = iconPosition === 'top' || iconPosition === 'start'
      const slot = isFirst ? label.firstElementChild : label.lastElementChild
      expect(slot?.getAttribute('aria-hidden')).toBe('true')
      expect(slot?.querySelector('#icon')).not.toBeNull()
      wrapper.unmount()
    }
  })

  it('takes its label as a slot, its attributes on the tab and its class on its box', () => {
    mountThemed(() =>
      h(Tabs, null, () =>
        h(
          Tab,
          { 'data-x': '1', 'aria-describedby': 'hint', class: 'box', as: 'div', title: 'Hint' },
          { label: () => h('b', null, 'Bold') }
        )
      )
    )
    const label = tab('Bold')
    expect(label.localName).toBe('div')
    expect(label.dataset.x).toBe('1')
    expect(label.getAttribute('aria-describedby')).toBe('hint')
    expect(label.getAttribute('type')).toBeNull()
    expect(label.title).toBe('Hint')
    expect(must(label.parentElement).classList.contains('box')).toBe(true)
  })

  it('closes from its button, a middle click and Delete, hidden from assistive technology', async () => {
    const onTabClose = vi.fn()
    mountThemed(() =>
      h(Tabs, { value: 'a', onTabClose }, () => [
        h(Tab, { value: 'a', label: 'A', closeLabel: 'Close A' }),
        h(Tab, { value: 'b', label: 'B' }),
      ])
    )
    const close = must(document.querySelector<HTMLElement>('[data-tab-close]'))
    expect(close.getAttribute('aria-hidden')).toBe('true')
    expect(close.getAttribute('aria-label')).toBeNull()
    expect(close.getAttribute('tabindex')).toBe('-1')
    close.click()
    expect(onTabClose).toHaveBeenLastCalledWith('a')
    expect(mouse(tab('A'), 'mousedown', 1).defaultPrevented).toBe(true)
    expect(mouse(tab('A'), 'mousedown', 0).defaultPrevented).toBe(false)
    mouse(tab('A'), 'auxclick', 1)
    mouse(tab('A'), 'auxclick', 2)
    expect(onTabClose).toHaveBeenCalledTimes(2)
    expect(key(tab('A'), 'Delete').defaultPrevented).toBe(true)
    expect(key(tab('A'), 'Enter').defaultPrevented).toBe(false)
    expect(onTabClose).toHaveBeenCalledTimes(3)
    // A tab that cannot close ignores them.
    expect(mouse(tab('B'), 'mousedown', 1).defaultPrevented).toBe(false)
    mouse(tab('B'), 'auxclick', 1)
    expect(key(tab('B'), 'Delete').defaultPrevented).toBe(false)
    expect(onTabClose).toHaveBeenCalledTimes(3)
  })

  it("keeps its close button the pointer's with `shouldAnnounceClose`: Close joins its menu", async () => {
    const onTabClose = vi.fn()
    mountThemed(() =>
      h(Tabs, { value: 'a', shouldAnnounceClose: true, onTabClose }, () => [
        h(Tab, { value: 'a', label: 'A', closeLabel: 'Close A' }),
        h(Tab, { value: 'b', label: 'B' }),
      ])
    )
    const close = must(document.querySelector<HTMLElement>('[data-tab-close]'))
    expect(close.getAttribute('aria-hidden')).toBe('true')
    expect(close.getAttribute('aria-label')).toBeNull()
    // A closable tab opens a menu of its Close row alone; no button of the pointer's opens it.
    expect(tab('A').getAttribute('aria-haspopup')).toBe('menu')
    expect(tab('A').getAttribute('aria-keyshortcuts')).toBe('Delete Shift+F10')
    expect(document.querySelector('[data-tab-menu]')).toBeNull()
    expect(tab('B').hasAttribute('aria-haspopup')).toBe(false)
    tab('A').focus()
    key(tab('A'), 'ContextMenu')
    await settle()
    const rows = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    expect(rows.map((element) => element.textContent?.trim())).toEqual(['Close A'])
    rows[0].click()
    expect(onTabClose).toHaveBeenCalledWith('a')
  })
})

describe("a tab's menu", () => {
  const rename = vi.fn()
  const mountMenu = (props: Record<string, unknown> = {}) =>
    mountThemed(() =>
      h(Tabs, { 'aria-label': 'Themes', defaultValue: 'light', ...props }, () => [
        h(Tab, {
          value: 'light',
          label: 'Light',
          closeLabel: 'Close Light',
          contextMenuItems: [
            { value: 'rename', label: 'Rename', onClick: rename },
            { type: 'divider' },
            { value: 'delete', label: 'Delete' },
          ],
          contextMenuLabel: 'Light actions',
          slotProps: { contextMenuButton: { 'data-testid': 'menu-button' } },
        }),
        h(Tab, { value: 'dark', label: 'Dark' }),
      ])
    )
  const menuButton = () => must(document.querySelector<HTMLElement>('[data-tab-menu]'))
  const menu = () => document.querySelector<HTMLElement>('[role="menu"]')
  const row = (label: string) =>
    must(
      [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
        (element) => element.textContent?.trim() === label
      )
    )

  it("gives the tab a button of its own beside it, the pointer's - hidden from assistive technology and out of the tab order", () => {
    mountMenu()
    const button = menuButton()
    expect(tab('Light').contains(button)).toBe(false)
    expect(button.getAttribute('aria-hidden')).toBe('true')
    expect(button.getAttribute('tabindex')).toBe('-1')
    expect(button.dataset.testid).toBe('menu-button')
    expect(button.previousElementSibling).toBe(tab('Light'))
    expect(must(button.nextElementSibling).hasAttribute('data-tab-close')).toBe(true)
    expect(document.querySelectorAll('[data-tab-menu]')).toHaveLength(1)
    expect(rulesOf(button)).toContain('visibility:visible')
  })

  it('tells assistive technology the focused tab opens a menu, by Shift+F10 beside Delete', () => {
    mountMenu()
    expect(tab('Light').getAttribute('aria-haspopup')).toBe('menu')
    expect(tab('Light').getAttribute('aria-keyshortcuts')).toBe('Delete Shift+F10')
    expect(tab('Dark').hasAttribute('aria-haspopup')).toBe(false)
    expect(tab('Dark').hasAttribute('aria-keyshortcuts')).toBe(false)
  })

  it('keeps the tablist to its tabs: nothing else in it is interactive to assistive technology', async () => {
    mountMenu()
    menuButton().click()
    await settle()
    const controls = list().querySelectorAll('button, a, input, [tabindex], [role="menu"]')
    const announced = [...controls].filter(
      (element) =>
        element.getAttribute('role') !== 'tab' && !element.closest('[aria-hidden="true"]')
    )
    expect(announced).toEqual([])
    expect(list().contains(menu())).toBe(false)
  })

  it('opens from its button, the focus going into the menu and back to the tab as it closes', async () => {
    mountMenu()
    menuButton().click()
    await settle()
    expect(menu()?.getAttribute('aria-label')).toBe('Light actions')
    expect(document.activeElement).toBe(row('Rename'))
    key(must(menu()), 'Escape')
    await settle()
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(tab('Light'))
  })

  it.each([
    ['Shift+F10', { key: 'F10', shiftKey: true }],
    ['the context-menu key', { key: 'ContextMenu' }],
  ])('opens from the focused tab with %s', async (_, init) => {
    mountMenu()
    tab('Light').focus()
    const event = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true })
    tab('Light').dispatchEvent(event)
    await settle()
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(row('Rename'))
  })

  it("opens on a right click at the pointer, the browser's own menu held back", async () => {
    mountMenu()
    expect(mouse(tab('Light'), 'contextmenu', 2).defaultPrevented).toBe(true)
    await settle()
    expect(menu()).not.toBeNull()
    expect(mouse(tab('Dark'), 'contextmenu', 2).defaultPrevented).toBe(false)
  })

  it('calls a chosen row, closes and gives the focus back to the tab', async () => {
    rename.mockClear()
    mountMenu()
    menuButton().click()
    await settle()
    row('Rename').click()
    await settle()
    expect(rename).toHaveBeenCalledTimes(1)
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(tab('Light'))
  })

  it('ends the menu with a Close row, after a divider, with `shouldAnnounceClose`', async () => {
    const onTabClose = vi.fn()
    mountMenu({ shouldAnnounceClose: true, onTabClose })
    menuButton().click()
    await settle()
    const rows = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    expect(rows.map((element) => element.textContent?.trim())).toEqual([
      'Rename',
      'Delete',
      'Close Light',
    ])
    expect(must(menu()).querySelectorAll('[role="separator"]')).toHaveLength(2)
    row('Close Light').click()
    expect(onTabClose).toHaveBeenCalledWith('light')
  })

  it('leaves a tab with no rows without a menu, and its keys to the tab', () => {
    mountThemed(() =>
      h(Tabs, { 'aria-label': 'Themes' }, () =>
        h(Tab, { value: 'light', label: 'Light', contextMenuItems: [] })
      )
    )
    expect(document.querySelector('[data-tab-menu]')).toBeNull()
    const event = new KeyboardEvent('keydown', {
      key: 'F10',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    })
    tab('Light').dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })
})

describe('TabContext, TabList and TabPanel', () => {
  const panels = () => [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
  const linked = (props: Record<string, unknown> = {}, listProps: Record<string, unknown> = {}) =>
    mountThemed(() =>
      h(TabContext, props, () => [
        h(TabList, { 'aria-label': 'Sections', ...listProps }, () => [
          h(Tab, { value: 'a', label: 'A', closeLabel: 'Close' }),
          h(Tab, { value: 'b', label: 'B' }),
        ]),
        h(
          TabPanel,
          { value: 'a', bg: 'paper', class: 'panel', style: sheet.mark },
          () => 'Panel A'
        ),
        h(TabPanel, { value: 'b', 'data-testid': 'b' }, () => 'Panel B'),
      ])
    )

  it('links each tab to its panel, showing the selected one', () => {
    linked({ defaultValue: 'a' })
    const [first, second] = panels()
    expect(tab('A').getAttribute('aria-controls')).toBe(first.id)
    expect(first.getAttribute('aria-labelledby')).toBe(tab('A').id)
    expect(first.hidden).toBe(false)
    expect(first.textContent).toBe('Panel A')
    expect(first.getAttribute('tabindex')).toBe('0')
    expect(first.classList.contains('panel')).toBe(true)
    expect(rulesOf(first)).toContain('opacity:0.5')
    expect(second.hidden).toBe(true)
    expect(second.textContent).toBe('')
    expect(second.dataset.testid).toBe('b')
  })

  it('chooses through the context, telling both listeners and `v-model`', async () => {
    const onContext = vi.fn()
    const onList = vi.fn()
    const onUpdate = vi.fn()
    const onTabClose = vi.fn()
    linked(
      { defaultValue: 'a', onChange: onContext, 'onUpdate:modelValue': onUpdate },
      { onChange: onList, onTabClose }
    )
    tab('B').click()
    await settle()
    expect(onContext).toHaveBeenCalledWith('b')
    expect(onList).toHaveBeenCalledWith('b')
    expect(onUpdate).toHaveBeenCalledWith('b')
    expect(panels()[1].hidden).toBe(false)
    must(document.querySelector<HTMLElement>('[data-tab-close]')).click()
    expect(onTabClose).toHaveBeenCalledWith('a')
  })

  it('follows `v-model` and `value`, and keeps a panel mounted when asked', async () => {
    const value = ref('b')
    mountThemed(() =>
      h(TabContext, { modelValue: value.value }, () => [
        h(TabList, null, () => [
          h(Tab, { value: 'a', label: 'A' }),
          h(Tab, { value: 'b', label: 'B' }),
        ]),
        h(TabPanel, { value: 'a', shouldKeepMounted: true }, () => 'Kept'),
      ])
    )
    expect(tab('B').getAttribute('aria-selected')).toBe('true')
    expect(panels()[0].hidden).toBe(true)
    expect(panels()[0].textContent).toBe('Kept')
    value.value = 'a'
    await settle()
    expect(tab('A').getAttribute('aria-selected')).toBe('true')
    const theme = defineThemes(
      { dark: darkTheme },
      { TabPanel: { defaultProps: { shouldKeepMounted: true } } }
    ).dark
    mountThemed(
      () => h(TabContext, { value: 'x' }, () => h(TabPanel, { value: 'y' }, () => 'Theme kept')),
      theme
    )
    expect(panels().at(-1)?.textContent).toBe('Theme kept')
  })

  it('throws outside a TabContext', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountThemed(() => h(TabPanel, { value: 'a' }))).toThrow(
      'A TabPanel must be inside a TabContext.'
    )
    expect(() => mountThemed(() => h(TabList))).toThrow('A TabList must be inside a TabContext.')
  })
})

describe('TabScrollButton', () => {
  it('is a button out of the tab order, hidden from assistive technology, with a chevron', () => {
    const onClick = vi.fn()
    mountThemed(() => [
      h(TabScrollButton, { direction: 'end', onClick, 'data-testid': 'end', style: sheet.mark }),
      h(
        TabScrollButton,
        { direction: 'start', orientation: 'vertical', isHidden: true, disabled: true },
        () => 'Up'
      ),
    ])
    const [end, start] = [...document.querySelectorAll<HTMLButtonElement>('button')]
    expect(end.getAttribute('aria-hidden')).toBe('true')
    expect(end.getAttribute('tabindex')).toBe('-1')
    expect(end.dataset.scrollDirection).toBe('end')
    expect(end.querySelector('svg')).not.toBeNull()
    expect(rulesOf(end)).toContain('opacity:0.5')
    end.click()
    expect(onClick).toHaveBeenCalledOnce()
    expect(start.textContent).toBe('Up')
    expect(start.disabled).toBe(true)
    expect(rulesOf(start)).toContain('visibility:hidden')
  })

  it('takes the orientation of the row it sits in', () => {
    mountThemed(() =>
      h(
        Tabs,
        { orientation: 'vertical' },
        { startContent: () => h(TabScrollButton, { direction: 'end' }) }
      )
    )
    const button = must(document.querySelector<HTMLElement>('[data-scroll-direction]'))
    expect(rulesOf(button)).toContain('min-height')
  })

  it("takes the theme's colors, and draws its stretch of an enclosed divider in a row", () => {
    const theme = defineThemes({ dark: darkTheme }, {
      TabScrollButton: { defaultProps: { color: 'error', textColor: 'secondary' } },
    } as const).dark
    mountThemed(
      () =>
        h(
          Tabs,
          { value: 'a', variant: 'enclosed', overflowBehavior: 'scroll', scrollButtons: 'always' },
          () => h(Tab, { value: 'a', label: 'A' })
        ),
      theme
    )
    const [start] = [...document.querySelectorAll<HTMLElement>('[data-scroll-direction]')]
    expect(rulesOf(start)).toContain('box-shadow')
    expect(rulesOf(start)).toContain('color:var(--gild-text-secondary)')
  })
})

/** Lays the list out as `room` pixels across, holding tabs of `size` and scrolling `total` pixels. */
const layOut = (room: number, size: number, total = room) => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return this.getAttribute('role') === 'tablist' ? room : 0
  })
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return this.getAttribute('role') === 'tablist' ? total : 0
  })
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement
  ) {
    return new DOMRect(0, 0, this.dataset.tabValue === undefined ? room : size, 40)
  })
}

/** A stand-in for the observer jsdom lacks: it keeps what it was told to call. */
const observe = () => {
  const calls: (() => void)[] = []
  const disconnect = vi.fn()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        calls.push(callback)
      }
      observe() {}
      disconnect = disconnect
    }
  )
  return { calls, disconnect }
}

describe('Tabs that scroll', () => {
  it('shows a scroll button at each end while its tabs overflow, and scrolls a view', async () => {
    layOut(100, 80, 300)
    const scrollBy = vi.fn()
    Object.defineProperty(HTMLElement.prototype, 'scrollBy', {
      configurable: true,
      value: scrollBy,
    })
    const observer = observe()
    const wrapper = mountThemed(() =>
      h(Tabs, { value: 'a', overflowBehavior: 'scroll' }, () =>
        ['a', 'b', 'c'].map((value) => h(Tab, { value, label: value.toUpperCase() }))
      )
    )
    await settle()
    const buttons = () => [...document.querySelectorAll<HTMLElement>('[data-scroll-direction]')]
    expect(buttons()).toHaveLength(2)
    // At the start: nothing to scroll back to, so the start button is hidden.
    expect(rulesOf(buttons()[0])).toContain('visibility:hidden')
    buttons()[1].click()
    expect(scrollBy).toHaveBeenCalledWith({ left: 100, behavior: 'smooth' })
    list().dispatchEvent(new Event('scroll'))
    observer.calls.forEach((call) => call())
    wrapper.unmount()
    expect(observer.disconnect).toHaveBeenCalled()
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollBy')
  })

  it('keeps both buttons with `always`, takes another button by `slots`, and none with `never`', async () => {
    layOut(100, 80)
    const Custom = defineComponent(
      (props: { direction: string }) => () => h('i', { 'data-custom': props.direction }),
      { props: ['direction'] }
    )
    const wrapper = mountThemed(() =>
      h(
        Tabs,
        {
          value: 'a',
          overflowBehavior: 'scroll',
          scrollButtons: 'always',
          slots: { scrollButton: Custom },
        },
        () => h(Tab, { value: 'a', label: 'A' })
      )
    )
    await settle()
    expect(document.querySelectorAll('[data-custom]')).toHaveLength(2)
    wrapper.unmount()
    mountThemed(() =>
      h(Tabs, { value: 'a', overflowBehavior: 'scroll', scrollButtons: 'never' }, () =>
        h(Tab, { value: 'a', label: 'A' })
      )
    )
    await settle()
    expect(document.querySelectorAll('[data-scroll-direction]')).toHaveLength(0)
  })

  it('stops listening when it stops scrolling', async () => {
    layOut(100, 80, 300)
    const behavior = ref<'scroll' | 'none'>('scroll')
    mountThemed(() =>
      h(Tabs, { value: 'a', overflowBehavior: behavior.value }, () =>
        h(Tab, { value: 'a', label: 'A' })
      )
    )
    await settle()
    behavior.value = 'none'
    await settle()
    expect(document.querySelectorAll('[data-scroll-direction]')).toHaveLength(0)
  })
})

describe('Tabs with an overflow menu', () => {
  const mountMenu = (extra: Record<string, unknown> = {}, rows?: () => VNodeChild) =>
    mountThemed(() =>
      h(
        Tabs,
        { value: 'a', overflowBehavior: 'menu', overflowLabel: 'More tabs', ...extra },
        rows ??
          (() => [
            h(Tab, { value: 'a', label: 'A' }),
            h(Tab, { value: 'b', label: 'B' }),
            h(Tab, { value: 'c', label: 'C', closeLabel: 'Close C' }),
            h(Tab, { value: 'd' }, { icon: () => h('i', { id: 'd-icon' }) }),
          ])
      )
    )
  const more = () => must(document.querySelector<HTMLElement>('[aria-label="More tabs"]'))
  const row = (label: string) =>
    must(
      [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((element) =>
        element.textContent?.includes(label)
      )
    )
  // A row of the open submenu.
  const rowIn = (label: string) =>
    must(
      [
        ...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menu"] [role="menuitem"]'),
      ].find((element) => element.textContent?.trim() === label)
    )

  it('lists the tabs that do not fit in a menu, and chooses one from it', async () => {
    layOut(250, 100)
    const onChange = vi.fn()
    mountMenu({ onChange })
    await settle()
    expect(tabs()).toHaveLength(2)
    more().click()
    await settle()
    expect(row('C')).toBeDefined()
    expect(document.querySelector('[role="menuitem"] #d-icon')).not.toBeNull()
    row('C').click()
    await settle()
    expect(onChange).toHaveBeenCalledWith('c')
  })

  it('closes a closable row with its button or Delete', async () => {
    layOut(250, 100)
    const onTabClose = vi.fn()
    mountMenu({ onTabClose })
    await settle()
    more().click()
    await settle()
    const close = must(row('C').parentElement?.querySelector<HTMLElement>('button[tabindex="-1"]'))
    expect(close.getAttribute('aria-hidden')).toBe('true')
    close.click()
    expect(onTabClose).toHaveBeenLastCalledWith('c')
    expect(key(row('C'), 'Delete').defaultPrevented).toBe(true)
    expect(onTabClose).toHaveBeenCalledTimes(2)
    expect(key(row('C'), 'x').defaultPrevented).toBe(false)
    // A row that cannot close ignores it.
    key(must(document.querySelector('#d-icon')?.closest('[role="menuitem"]')), 'Delete')
    expect(onTabClose).toHaveBeenCalledTimes(2)
  })

  it("keeps a row's close button the pointer's with `shouldAnnounceClose`: Close is in its submenu, and measures on a resize", async () => {
    layOut(250, 100)
    const observer = observe()
    const onTabClose = vi.fn()
    const wrapper = mountMenu({ shouldAnnounceClose: true, onTabClose })
    await settle()
    more().click()
    await settle()
    const close = must(row('C').parentElement?.querySelector<HTMLElement>('button[tabindex="-1"]'))
    expect(close.getAttribute('aria-hidden')).toBe('true')
    expect(document.querySelector('[aria-label="Close C"]')).toBeNull()
    expect(row('C').getAttribute('aria-haspopup')).toBe('menu')
    row('C').focus()
    await settle()
    expect(rowIn('C')).toBeDefined()
    rowIn('Close C').click()
    expect(onTabClose).toHaveBeenCalledWith('c')
    observer.calls.forEach((call) => call())
    wrapper.unmount()
    expect(observer.disconnect).toHaveBeenCalled()
  })

  it("keeps an overflowed tab's menu as its row's submenu: the pointer runs a row", async () => {
    layOut(250, 100)
    const onChange = vi.fn()
    const onRename = vi.fn()
    mountMenu({ onChange }, () => [
      h(Tab, { value: 'a', label: 'A' }),
      h(Tab, { value: 'b', label: 'B' }),
      h(Tab, {
        value: 'c',
        label: 'Gamma',
        contextMenuLabel: 'Gamma actions',
        // A row's value is the menu's, never a tab's.
        contextMenuItems: [
          { label: 'Rename', onClick: onRename },
          { value: 'a', label: 'Pin' },
        ],
      }),
    ])
    await settle()
    more().click()
    await settle()
    // The menu focused its first row, the overflowed tab's, as it opened: its submenu is open.
    const gamma = row('Gamma')
    expect(gamma.getAttribute('aria-haspopup')).toBe('menu')
    expect(gamma.getAttribute('aria-expanded')).toBe('true')
    const submenu = must(document.getElementById(must(gamma.getAttribute('aria-controls'))))
    const rows = [...submenu.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    expect(rows.map((element) => element.textContent?.trim())).toEqual(['Gamma', 'Rename', 'Pin'])
    rows[1].click()
    expect(onRename).toHaveBeenCalledTimes(1)
    more().click()
    await settle()
    row('Gamma').focus()
    await settle()
    rowIn('Pin').click()
    expect(onChange).not.toHaveBeenCalled()
    more().click()
    await settle()
    row('Gamma').focus()
    await settle()
    rowIn('Gamma').click()
    expect(onChange).toHaveBeenCalledWith('c')
  })

  it("opens an overflowed tab's submenu with Right or Enter, and leaves it with Left or Escape", async () => {
    layOut(250, 100)
    const onRename = vi.fn()
    mountMenu({}, () => [
      h(Tab, { value: 'a', label: 'A' }),
      h(Tab, { value: 'b', label: 'B' }),
      h(Tab, {
        value: 'c',
        label: 'Gamma',
        contextMenuItems: [{ label: 'Rename', onClick: onRename }],
      }),
    ])
    await settle()
    more().click()
    await settle()
    const gamma = row('Gamma')
    gamma.focus()
    key(gamma, 'ArrowRight')
    await settle()
    expect(document.activeElement).toBe(rowIn('Gamma'))
    key(rowIn('Gamma'), 'ArrowLeft')
    await settle()
    expect(document.activeElement).toBe(gamma)
    key(gamma, 'Enter')
    await settle()
    key(rowIn('Gamma'), 'Escape')
    await settle()
    expect(document.activeElement).toBe(gamma)
    key(gamma, 'Enter')
    await settle()
    key(rowIn('Gamma'), 'ArrowDown')
    expect(document.activeElement).toBe(rowIn('Rename'))
    key(rowIn('Rename'), 'Enter')
    expect(onRename).toHaveBeenCalledTimes(1)
  })

  it('puts every tab back when the room grows', async () => {
    layOut(250, 100)
    const behavior = ref<'menu' | 'none'>('menu')
    mountThemed(() =>
      h(Tabs, { value: 'a', overflowBehavior: behavior.value }, () =>
        ['a', 'b', 'c'].map((value) => h(Tab, { value, label: value }))
      )
    )
    await settle()
    expect(tabs()).toHaveLength(2)
    behavior.value = 'none'
    await settle()
    expect(tabs()).toHaveLength(3)
  })
})
