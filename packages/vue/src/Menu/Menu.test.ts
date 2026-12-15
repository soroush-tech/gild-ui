import { h, inject, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountThemed, must, rulesOf } from '../testing/css'
import { MenuItem } from '../MenuItem'
import { Tooltip } from '../Tooltip'
import { ContextMenu, Menu, MenuDivider, MenuItems, MenuList, MenuListContext } from '.'
import type { MenuItemData } from '.'

const sheet = StyleSheet.create({ root: { color: 'rgb(1, 2, 3)' } })

const key = (target: Element, name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}
const trigger = () => must(document.querySelector<HTMLElement>('#trigger'))
const list = () => document.querySelector<HTMLElement>('[role="menu"]')
const row = (label: string) =>
  must(
    [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find(
      (element) => element.querySelector('[data-menu-label]')?.textContent?.trim() === label
    )
  )
const settle = async () => {
  await nextTick()
  await nextTick()
}

const rows = () => [
  h(MenuItem, { value: 'cut' }, () => 'Cut'),
  h(MenuItem, { value: 'copy' }, () => 'Copy'),
  h(MenuDivider),
  h(MenuItem, { value: 'paste', disabled: true }, () => 'Paste'),
]

const mountMenu = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mountThemed(() =>
    h(Menu, props, {
      trigger: () => h('button', { id: 'trigger' }, 'Edit'),
      default: rows,
      ...slots,
    })
  )

describe('Menu', () => {
  it('opens its list from the trigger, focuses the first row, and is placed and shown', async () => {
    const onOpen = vi.fn()
    const onUpdate = vi.fn()
    mountMenu({ onOpen, 'onUpdate:isOpen': onUpdate })
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(trigger().hasAttribute('aria-controls')).toBe(false)
    trigger().click()
    await settle()
    const menu = must(list())
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(trigger().getAttribute('aria-controls')).toBe(menu.id)
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger().id)
    expect(onOpen).toHaveBeenCalledOnce()
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    expect(document.activeElement).toBe(row('Cut'))
    const paper = must(menu.parentElement)
    expect(paper.style.visibility).toBe('visible')
    expect(rulesOf(paper)).toContain('position:fixed')
    expect(rulesOf(paper)).toContain('box-shadow:var(--gild-shadows-8)')
  })

  it('closes on a second press of its trigger, and gives the focus back', async () => {
    const onClose = vi.fn()
    mountMenu({ onClose })
    trigger().click()
    await settle()
    trigger().click()
    await settle()
    expect(list()).toBeNull()
    expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'triggerClick')
    expect(document.activeElement).toBe(trigger())
  })

  it('opens from the trigger on Up or Down, and leaves other keys alone', async () => {
    mountMenu()
    expect(key(trigger(), 'Enter').defaultPrevented).toBe(false)
    await settle()
    expect(list()).toBeNull()
    expect(key(trigger(), 'ArrowDown').defaultPrevented).toBe(true)
    await settle()
    expect(list()).not.toBeNull()
    expect(key(trigger(), 'ArrowUp').defaultPrevented).toBe(false)
  })

  it('closes on Escape, telling the key to its listener after', async () => {
    const onClose = vi.fn()
    const onKeydown = vi.fn()
    mountMenu({ onClose, onKeydown, defaultOpen: true })
    await settle()
    key(row('Cut'), 'Tab')
    expect(onKeydown).toHaveBeenCalledOnce()
    key(row('Cut'), 'Escape')
    await settle()
    expect(onClose).toHaveBeenCalledWith(expect.any(KeyboardEvent), 'escapeKey')
    expect(list()).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('closes as a row is chosen, telling its value', async () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()
    mountMenu({ onSelect, onClose, defaultOpen: true })
    await settle()
    row('Copy').click()
    await settle()
    expect(onSelect).toHaveBeenCalledWith('copy')
    expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'select')
    expect(list()).toBeNull()
  })

  it('closes where the focus went when it leaves the menu, not when it stays inside', async () => {
    const onClose = vi.fn()
    mountThemed(() => [
      h(
        Menu,
        { onClose, defaultOpen: true },
        {
          trigger: () => h('button', { id: 'trigger' }),
          default: rows,
        }
      ),
      h('input', { id: 'outside' }),
    ])
    await settle()
    row('Copy').focus()
    expect(onClose).not.toHaveBeenCalled()
    must(document.querySelector<HTMLElement>('#outside')).focus()
    await settle()
    expect(onClose).toHaveBeenCalledWith(expect.any(FocusEvent), 'blur')
    expect(document.activeElement).toBe(document.querySelector('#outside'))
  })

  it('steps a menu bar with Left and Right when it listens, swapped right to left', async () => {
    const onStep = vi.fn()
    const wrapper = mountMenu({ onStep, defaultOpen: true })
    await settle()
    expect(key(row('Cut'), 'ArrowRight').defaultPrevented).toBe(true)
    expect(onStep).toHaveBeenLastCalledWith(1)
    must(list()?.parentElement).setAttribute('dir', 'rtl')
    key(row('Cut'), 'ArrowRight')
    expect(onStep).toHaveBeenLastCalledWith(-1)
    wrapper.unmount()
    mountMenu({ defaultOpen: true })
    await settle()
    expect(key(row('Cut'), 'ArrowLeft').defaultPrevented).toBe(false)
  })

  it('is its owner s with isOpen: it asks, and does not move itself', async () => {
    const onOpen = vi.fn()
    const isOpen = ref(false)
    mountThemed(() =>
      h(
        Menu,
        { isOpen: isOpen.value, onOpen },
        { trigger: () => h('button', { id: 'trigger' }), default: rows }
      )
    )
    trigger().click()
    await settle()
    expect(onOpen).toHaveBeenCalledOnce()
    expect(list()).toBeNull()
    isOpen.value = true
    await settle()
    expect(list()).not.toBeNull()
  })

  it('names its list, hands it its data and aria attributes, and keeps class and style on the root', async () => {
    mountMenu({
      defaultOpen: true,
      'aria-label': 'Edit menu',
      'data-testid': 'menu',
      class: 'mine',
      style: sheet.root,
      id: 'edit-list',
      slotProps: {
        root: { 'data-slot': 'root' },
        paper: { 'data-slot': 'paper' },
        list: { 'data-slot': 'list' },
      },
    })
    await settle()
    const menu = must(list())
    expect(menu.id).toBe('edit-list')
    expect(menu.getAttribute('aria-label')).toBe('Edit menu')
    expect(menu.hasAttribute('aria-labelledby')).toBe(false)
    expect(menu.dataset).toMatchObject({ testid: 'menu', slot: 'list' })
    expect(must(menu.parentElement).dataset.slot).toBe('paper')
    const root = must(trigger().parentElement)
    expect(root.dataset.slot).toBe('root')
    expect(root.classList).toContain('mine')
    expect(rulesOf(root)).toContain('color:rgb(1, 2, 3)')
    expect(rulesOf(root)).toContain('display:inline-flex')
  })

  it('keeps the id and the listeners of its trigger', async () => {
    const onClick = vi.fn()
    mountThemed(() =>
      h(Menu, null, {
        trigger: () => h('button', { id: 'trigger', onClick }),
        default: rows,
      })
    )
    trigger().click()
    await settle()
    expect(onClick).toHaveBeenCalledOnce()
    expect(must(list()).getAttribute('aria-labelledby')).toBe('trigger')
  })

  it('gives the focus back to a trigger in a Tooltip', async () => {
    mountThemed(() =>
      h(
        Menu,
        { defaultOpen: true },
        {
          trigger: () =>
            h(Tooltip, { title: 'More', id: 'trigger' }, { default: () => h('button') }),
          default: rows,
        }
      )
    )
    await settle()
    key(row('Cut'), 'Escape')
    await settle()
    expect(document.activeElement).toBe(trigger())
  })

  it('takes its rows as data: rows, dividers and submenus', async () => {
    const onClick = vi.fn()
    const items: MenuItemData[] = [
      { value: 'new', label: 'New', shortcut: 'Ctrl+N', onClick },
      { type: 'divider' },
      { label: 'Recent', submenu: [{ value: 'a', label: 'A.txt' }], emptyLabel: 'None' },
      { label: 'Shared', submenu: null, emptyLabel: h('em', 'Nothing yet') },
      { label: 'Icons', startIcon: h('i', { id: 'icon' }), shortcut: h('kbd', 'K') },
      { label: 'Plain', submenu: [] },
    ]
    mountMenu({ defaultOpen: true, items })
    await settle()
    expect(row('New').getAttribute('aria-keyshortcuts')).toBe('Ctrl+N')
    expect(document.querySelector('[role="separator"]')).not.toBeNull()
    expect(row('Recent').getAttribute('aria-haspopup')).toBe('menu')
    expect(document.querySelector('#icon')).not.toBeNull()
    expect(document.querySelector('kbd')?.textContent).toBe('K')
    row('Shared').focus()
    await settle()
    expect(document.querySelector('em')?.textContent).toBe('Nothing yet')
    row('Recent').focus()
    await settle()
    expect(row('A.txt')).not.toBeNull()
    row('New').click()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('says it is empty with its empty label, as text or a slot, and stays empty without one', async () => {
    const empty = mountMenu({ defaultOpen: true, items: [], emptyLabel: 'Nothing here' })
    await settle()
    expect(row('Nothing here').getAttribute('aria-disabled')).toBe('true')
    empty.unmount()
    const slotted = mountThemed(() =>
      h(
        Menu,
        { defaultOpen: true },
        {
          trigger: () => h('button', { id: 'trigger' }),
          emptyLabel: () => 'Soon',
        }
      )
    )
    await settle()
    expect(row('Soon')).not.toBeNull()
    slotted.unmount()
    mountThemed(() =>
      h(Menu, { defaultOpen: true }, { trigger: () => h('button', { id: 'trigger' }) })
    )
    await settle()
    expect(must(list()).children).toHaveLength(0)
  })

  it('takes its look from the theme', async () => {
    const themes = defineThemes({ light: darkTheme }, {
      Menu: {
        defaultProps: { elevation: 2, layer: 'tooltip', borderRadius: 'md', dense: true },
        styleOverrides: { list: { color: 'red' } },
      },
    } satisfies ThemeComponents)
    mountThemed(
      () =>
        h(
          Menu,
          { defaultOpen: true },
          { trigger: () => h('button', { id: 'trigger' }), default: rows }
        ),
      themes.light
    )
    await settle()
    const paper = must(list()?.parentElement)
    expect(rulesOf(paper)).toContain('box-shadow:var(--gild-shadows-2)')
    expect(rulesOf(paper)).toContain('z-index:var(--gild-z-order-tooltip)')
    expect(rulesOf(must(list()))).toContain('color:red')
  })

  it('places itself again as the window changes, until it closes', async () => {
    const wrapper = mountMenu({ defaultOpen: true })
    await settle()
    must(trigger().parentElement).getBoundingClientRect = () => new DOMRect(10, 40, 80, 30)
    window.dispatchEvent(new Event('resize'))
    expect(must(list()?.parentElement).style.top).toBe('70px')
    wrapper.unmount()
    window.dispatchEvent(new Event('scroll'))
  })
})

describe('MenuList', () => {
  const mountList = (props: Record<string, unknown> = {}) =>
    mountThemed(() =>
      h(MenuList, { 'aria-label': 'Branch', ...props }, () => [
        h(MenuItem, { value: 'redo' }, () => 'Redo'),
        h(MenuItem, { value: 'rename', disabled: true }, () => 'Rename'),
        h(MenuItem, { value: 'run' }, () => 'Run'),
        h(MenuItem, { value: 'reset' }, () => 'Reset'),
      ])
    )

  afterEach(() => vi.useRealTimers())

  it('is a menu that takes the focus itself, drawn without bullets', () => {
    mountList()
    const menu = must(list())
    expect(menu.tagName).toBe('UL')
    expect(menu.tabIndex).toBe(-1)
    expect(rulesOf(menu)).toContain('list-style:none')
  })

  it('moves the focus with the arrow keys, Home and End, skipping disabled rows and wrapping', () => {
    mountList()
    row('Redo').focus()
    expect(key(row('Redo'), 'ArrowDown').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(row('Run'))
    key(row('Run'), 'End')
    expect(document.activeElement).toBe(row('Reset'))
    key(row('Reset'), 'ArrowDown')
    expect(document.activeElement).toBe(row('Redo'))
    key(row('Redo'), 'Home')
    expect(document.activeElement).toBe(row('Redo'))
    key(row('Redo'), 'ArrowUp')
    expect(document.activeElement).toBe(row('Reset'))
  })

  it('stops at either end without shouldWrap, and leaves keys it does not know', () => {
    mountList({ shouldWrap: false })
    row('Reset').focus()
    key(row('Reset'), 'ArrowDown')
    expect(document.activeElement).toBe(row('Reset'))
    expect(key(row('Reset'), 'Tab').defaultPrevented).toBe(false)
  })

  it('jumps to a row by what is typed', () => {
    mountList()
    // The clock is held only once the listeners are on: Vue drops an event older than its listener.
    vi.useFakeTimers()
    vi.advanceTimersByTime(1000)
    row('Redo').focus()
    key(row('Redo'), 'r')
    expect(document.activeElement).toBe(row('Run'))
    vi.advanceTimersByTime(100)
    key(row('Run'), 'e')
    expect(document.activeElement).toBe(row('Reset'))
    expect(key(row('Reset'), 'z').defaultPrevented).toBe(false)
  })

  it('tells its keydown listener first, which can keep the key from it', () => {
    const onKeydown = vi.fn((event: KeyboardEvent) => event.preventDefault())
    mountList({ onKeydown })
    row('Redo').focus()
    key(row('Redo'), 'ArrowDown')
    expect(onKeydown).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(row('Redo'))
  })

  it('leaves the keys of a nested list to it', () => {
    mountThemed(() =>
      h(MenuList, null, () => [
        h(MenuItem, null, () => 'Outer'),
        h(
          'li',
          { role: 'none' },
          h(MenuList, { id: 'inner' }, () => h(MenuItem, null, () => 'Inner'))
        ),
      ])
    )
    row('Inner').focus()
    key(row('Inner'), 'ArrowDown')
    expect(document.activeElement).toBe(row('Inner'))
  })

  it('focuses its checked row, or itself with no row, as it mounts with shouldAutoFocus', async () => {
    mountThemed(() =>
      h(MenuList, { shouldAutoFocus: true }, () => [
        h(MenuItem, { role: 'menuitemradio' }, () => 'One'),
        h(MenuItem, { role: 'menuitemradio', selected: true }, () => 'Two'),
      ])
    )
    await settle()
    expect(document.activeElement).toBe(row('Two'))
    mountThemed(() => h(MenuList, { shouldAutoFocus: true, id: 'empty' }))
    await settle()
    expect(document.activeElement).toBe(document.querySelector('#empty'))
  })

  it('moves no focus as it mounts without shouldAutoFocus', async () => {
    mountThemed(() =>
      h(MenuList, null, () => [
        h(MenuItem, { role: 'menuitemradio' }, () => 'One'),
        h(MenuItem, { role: 'menuitemradio', selected: true }, () => 'Two'),
      ])
    )
    await settle()
    expect(document.activeElement).toBe(document.body)
  })

  it('tells select of a chosen row with a value, and gives its rows its look', () => {
    const onSelect = vi.fn()
    mountThemed(() =>
      h(MenuList, { onSelect, color: 'secondary', size: 'sm', dense: true }, () => [
        h(MenuItem, { value: 'a' }, () => 'A'),
        h(MenuItem, null, () => 'B'),
      ])
    )
    row('A').click()
    row('B').click()
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith('a')
    expect(rulesOf(row('A'))).toContain(`color:var(--gild-palette-secondary-main)`)
  })

  it('gives its look to a list inside it, and tells it of a choice there', () => {
    const outer = vi.fn()
    const looks: unknown[] = []
    const Probe = {
      setup() {
        const context = inject(MenuListContext, null)
        looks.push(context?.value.color)
        return () => null
      },
    }
    mountThemed(() =>
      h(MenuList, { onSelect: outer, color: 'secondary' }, () =>
        h(MenuList, null, () => [h(MenuItem, { value: 'x' }, () => 'X'), h(Probe)])
      )
    )
    row('X').click()
    expect(outer).toHaveBeenCalledWith('x')
    expect(looks).toEqual(['secondary'])
  })
})

describe('MenuDivider', () => {
  it('is a separator line', () => {
    mountThemed(() => h(MenuDivider, { class: 'line', 'data-testid': 'divider' }))
    const divider = must(document.querySelector<HTMLElement>('[role="separator"]'))
    expect(divider.tagName).toBe('LI')
    expect(divider.classList).toContain('line')
    expect(rulesOf(divider)).toContain('border-top-style:solid')
  })
})

describe('MenuItems', () => {
  it('renders rows from data in a list', () => {
    mountThemed(() =>
      h(MenuList, null, () => h(MenuItems, { items: [{ label: 'One' }, { type: 'divider' }] }))
    )
    expect(row('One')).not.toBeNull()
    expect(document.querySelector('[role="separator"]')).not.toBeNull()
  })
})

describe('ContextMenu', () => {
  const target = () => must(document.querySelector<HTMLElement>('#target'))
  const mountContext = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
    mountThemed(() =>
      h(ContextMenu, props, {
        target: () => h('div', { id: 'target', tabindex: 0 }, 'Canvas'),
        default: rows,
        ...slots,
      })
    )
  const rightClick = (x: number, y: number) => {
    const event = new MouseEvent('contextmenu', {
      clientX: x,
      clientY: y,
      bubbles: true,
      cancelable: true,
    })
    target().dispatchEvent(event)
    return event
  }

  it('opens at the pointer on a right-click, holding back the browser s own menu', async () => {
    mountContext({ 'aria-label': 'Canvas actions', 'data-testid': 'context' })
    expect(rightClick(120, 80).defaultPrevented).toBe(true)
    await settle()
    const paper = must(list()?.parentElement)
    expect(paper.style).toMatchObject({ top: '80px', left: '120px' })
    expect(must(list()).getAttribute('aria-label')).toBe('Canvas actions')
    expect(must(list()).dataset.testid).toBe('context')
    expect(document.activeElement).toBe(row('Cut'))
    expect(rulesOf(must(target().parentElement))).toContain('display:contents')
  })

  it('opens at the focused element from the keyboard, and closes on Escape with the focus back', async () => {
    const onClose = vi.fn()
    mountContext({ onClose })
    target().getBoundingClientRect = () => new DOMRect(30, 50, 100, 20)
    target().focus()
    expect(key(target(), 'a').defaultPrevented).toBe(false)
    expect(key(target(), 'F10', { shiftKey: true }).defaultPrevented).toBe(true)
    await settle()
    expect(must(list()?.parentElement).style).toMatchObject({ top: '70px', left: '30px' })
    key(row('Cut'), 'Escape')
    await settle()
    expect(onClose).toHaveBeenCalledWith(expect.any(KeyboardEvent), 'escapeKey')
    expect(list()).toBeNull()
    expect(document.activeElement).toBe(target())
  })

  it('closes as a row is chosen, and where the focus went when it leaves', async () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()
    const onKeydown = vi.fn()
    mountThemed(() => [
      h(
        ContextMenu,
        { onSelect, onClose, onKeydown },
        {
          target: () => h('div', { id: 'target' }),
          default: rows,
        }
      ),
      h('input', { id: 'outside' }),
    ])
    rightClick(1, 1)
    await settle()
    key(row('Cut'), 'Tab')
    expect(onKeydown).toHaveBeenCalled()
    row('Copy').click()
    await settle()
    expect(onSelect).toHaveBeenCalledWith('copy')
    expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'select')
    rightClick(1, 1)
    await settle()
    must(document.querySelector<HTMLElement>('#outside')).focus()
    await settle()
    expect(onClose).toHaveBeenLastCalledWith(expect.any(FocusEvent), 'blur')
    expect(list()).toBeNull()
  })

  it('opens where the app says when it is controlled, and leaves the right-click to the app', async () => {
    const isOpen = ref(false)
    const onUpdate = vi.fn((value: boolean) => (isOpen.value = value))
    mountThemed(() => [
      h('button', { id: 'before' }),
      h(
        ContextMenu,
        {
          isOpen: isOpen.value,
          anchorPosition: { top: 40, left: 50 },
          'onUpdate:isOpen': onUpdate,
        },
        { target: () => h('div', { id: 'target' }), default: rows }
      ),
    ])
    expect(rightClick(5, 5).defaultPrevented).toBe(false)
    expect(key(target(), 'ContextMenu').defaultPrevented).toBe(false)
    must(document.querySelector<HTMLElement>('#before')).focus()
    isOpen.value = true
    await settle()
    expect(must(list()?.parentElement).style).toMatchObject({ top: '40px', left: '50px' })
    key(row('Cut'), 'Escape')
    await settle()
    expect(onUpdate).toHaveBeenCalledWith(false)
    expect(list()).toBeNull()
    expect(document.activeElement).toBe(document.querySelector('#before'))
  })

  it('closes once, with its first reason, as the focus goes back to an element outside it', async () => {
    const isOpen = ref(false)
    const onClose = vi.fn()
    mountThemed(() => [
      h('button', { id: 'before' }),
      h(
        ContextMenu,
        {
          isOpen: isOpen.value,
          anchorPosition: { top: 40, left: 50 },
          onClose,
          'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
        },
        { default: rows }
      ),
    ])
    must(document.querySelector<HTMLElement>('#before')).focus()
    isOpen.value = true
    await settle()
    key(row('Cut'), 'Escape')
    await settle()
    expect(document.activeElement).toBe(document.querySelector('#before'))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledWith(expect.any(KeyboardEvent), 'escapeKey')
  })

  it('stays closed when controlled with no point, and needs no target', async () => {
    mountThemed(() => h(ContextMenu, { isOpen: true }, { default: rows }))
    await settle()
    expect(list()).toBeNull()
  })

  it('takes its rows as data, its empty label, and its look from the theme', async () => {
    const themes = defineThemes({ light: darkTheme }, {
      ContextMenu: {
        defaultProps: { elevation: 4, layer: 'tooltip', dense: true },
        styleOverrides: { paper: { color: 'blue' } },
      },
    } satisfies ThemeComponents)
    mountThemed(
      () =>
        h(
          ContextMenu,
          {
            isOpen: true,
            anchorPosition: { top: 1, left: 1 },
            items: [],
            emptyLabel: 'Empty',
            id: 'ctx',
          },
          { target: () => h('div', { id: 'target' }) }
        ),
      themes.light
    )
    await settle()
    expect(row('Empty')).not.toBeNull()
    expect(must(list()).id).toBe('ctx')
    expect(rulesOf(must(list()?.parentElement))).toContain('color:blue')
  })

  it('says it is empty with its empty label slot, and with nothing at all', async () => {
    const slotted = mountThemed(() =>
      h(
        ContextMenu,
        { isOpen: true, anchorPosition: { top: 1, left: 1 } },
        {
          emptyLabel: () => 'Soon',
        }
      )
    )
    await settle()
    expect(row('Soon')).not.toBeNull()
    slotted.unmount()
    mountThemed(() =>
      h(ContextMenu, {
        isOpen: true,
        anchorPosition: { top: 1, left: 1 },
        items: [{ label: 'Data' }],
      })
    )
    await settle()
    expect(row('Data')).not.toBeNull()
  })
})
