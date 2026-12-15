import { defineComponent, h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountThemed, must, rulesOf } from '../testing/css'
import { ContextMenu, Menu, MenuList } from '../Menu'
import { MenuItem } from '.'
import { Submenu } from './Submenu'
import { useMenuContext } from '../Menu/MenuContext'

const sheet = StyleSheet.create({ row: { color: 'rgb(1, 2, 3)' } })

const key = (target: Element, name: string, type = 'keydown') => {
  const event = new KeyboardEvent(type, { key: name, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}
const row = (label: string) =>
  must(
    [...document.querySelectorAll<HTMLElement>('[role^="menuitem"], [role="option"]')].find(
      (element) =>
        (element.querySelector('[data-menu-label]') ?? element).textContent?.trim() === label
    )
  )
const settle = async () => {
  await nextTick()
  await nextTick()
}
const inList = (...rows: (() => unknown)[]) =>
  mountThemed(() => h(MenuList, { 'aria-label': 'List' }, () => rows.map((make) => make())))

describe('MenuItem as an option', () => {
  it('is an option, selected or not, with a check column when multiple', () => {
    mountThemed(() => [
      h(MenuItem, { value: 'a', selected: true, multiple: true }, () => 'A'),
      h(MenuItem, { value: 'b', multiple: true, highlighted: true }, () => 'B'),
    ])
    expect(row('A').getAttribute('role')).toBe('option')
    expect(row('A').getAttribute('aria-selected')).toBe('true')
    expect(row('A').querySelector('svg')).not.toBeNull()
    expect(row('B').querySelector('svg')).toBeNull()
    expect(rulesOf(row('B'))).toContain('background-color')
  })

  it('tells select of its value as it is chosen, keeping the focus where it was', () => {
    const onSelect = vi.fn()
    mountThemed(() => [
      h(MenuItem, { value: 'a', onSelect }, () => 'A'),
      h(MenuItem, { onSelect }, () => 'None'),
    ])
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    row('A').dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    row('A').click()
    row('None').click()
    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith('a')
  })

  it('is drawn as the element it is given', () => {
    mountThemed(() => h(MenuItem, { as: 'div', value: 'a' }, () => 'A'))
    expect(row('A').tagName).toBe('DIV')
  })
})

describe('MenuItem in a menu', () => {
  it('is a row with an icon column, its label and its shortcut', () => {
    inList(() =>
      h(
        MenuItem,
        { shortcut: 'Ctrl+S', 'data-testid': 'save', class: 'mine', style: sheet.row },
        { default: () => 'Save', startIcon: () => h('i', { id: 'icon' }) }
      )
    )
    const save = row('Save')
    expect(save.tagName).toBe('LI')
    expect(save.getAttribute('role')).toBe('menuitem')
    expect(save.tabIndex).toBe(-1)
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Ctrl+S')
    expect(save.dataset.testid).toBe('save')
    expect(save.classList).toContain('mine')
    expect(rulesOf(save)).toContain('color:rgb(1, 2, 3)')
    expect(save.querySelector('#icon')?.parentElement?.getAttribute('aria-hidden')).toBe('true')
    expect(save.textContent).toContain('Ctrl+S')
  })

  it('announces the keys it is told, and shows a shortcut of any content', () => {
    inList(() =>
      h(
        MenuItem,
        { 'aria-keyshortcuts': 'Control+=' },
        { default: () => 'Zoom', shortcut: () => h('kbd', 'Ctrl+=') }
      )
    )
    expect(row('Zoom').getAttribute('aria-keyshortcuts')).toBe('Control+=')
    expect(row('Zoom').querySelector('kbd')).not.toBeNull()
  })

  it('ticks a checked radio or checkbox row', () => {
    inList(
      () => h(MenuItem, { role: 'menuitemradio', selected: true }, () => 'On'),
      () => h(MenuItem, { role: 'menuitemcheckbox' }, () => 'Off')
    )
    expect(row('On').getAttribute('aria-checked')).toBe('true')
    expect(row('On').querySelector('svg')).not.toBeNull()
    expect(row('Off').getAttribute('aria-checked')).toBe('false')
    expect(row('Off').querySelector('svg')).toBeNull()
  })

  it('is chosen by a click, Enter, or Space on release', () => {
    const onClick = vi.fn()
    const onSelect = vi.fn()
    mountThemed(() =>
      h(MenuList, { onSelect }, () => h(MenuItem, { value: 'go', onClick }, () => 'Go'))
    )
    row('Go').click()
    expect(key(row('Go'), 'Enter').defaultPrevented).toBe(true)
    expect(key(row('Go'), ' ').defaultPrevented).toBe(true)
    expect(onClick).toHaveBeenCalledTimes(2)
    key(row('Go'), ' ', 'keyup')
    key(row('Go'), 'a', 'keyup')
    expect(key(row('Go'), 'a').defaultPrevented).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(onSelect).toHaveBeenCalledTimes(3)
  })

  it('lets a press through, to take the focus itself', () => {
    inList(() => h(MenuItem, null, () => 'Press'))
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    row('Press').dispatchEvent(down)
    expect(down.defaultPrevented).toBe(false)
  })

  it('is not chosen while disabled, and is greyed', () => {
    const onClick = vi.fn()
    inList(() => h(MenuItem, { disabled: true, onClick }, () => 'Off'))
    row('Off').click()
    expect(onClick).not.toHaveBeenCalled()
    expect(row('Off').getAttribute('aria-disabled')).toBe('true')
    expect(rulesOf(row('Off'))).toContain('cursor:default')
  })

  it('takes the focus as the pointer moves over it, unless disabled', () => {
    inList(
      () => h(MenuItem, null, () => 'One'),
      () => h(MenuItem, { disabled: true }, () => 'Two')
    )
    const move = (target: Element) =>
      target.dispatchEvent(new Event('pointermove', { bubbles: true }))
    move(row('One'))
    expect(document.activeElement).toBe(row('One'))
    move(row('One'))
    move(row('Two'))
    expect(document.activeElement).toBe(row('One'))
  })

  it('takes a class while it has keyboard focus, and focuses itself with autoFocus', async () => {
    const matches = Element.prototype.matches
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
      this: Element,
      selector: string
    ) {
      return selector === ':focus-visible' ? true : matches.call(this, selector)
    })
    const auto = ref(false)
    inList(
      () => h(MenuItem, { focusVisibleClassName: 'keyed' }, () => 'Keyed'),
      () => h(MenuItem, { autoFocus: auto.value }, () => 'Auto'),
      () => h(MenuItem, { autoFocus: true }, () => 'First')
    )
    expect(document.activeElement).toBe(row('First'))
    row('Keyed').focus()
    await nextTick()
    expect(row('Keyed').classList).toContain('keyed')
    auto.value = true
    await settle()
    expect(document.activeElement).toBe(row('Auto'))
    expect(row('Keyed').classList).not.toContain('keyed')
    auto.value = false
    await settle()
    expect(document.activeElement).toBe(row('Auto'))
    vi.restoreAllMocks()
  })

  it('takes no class for a focus where :focus-visible is not known', async () => {
    const matches = Element.prototype.matches
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
      this: Element,
      selector: string
    ) {
      if (selector === ':focus-visible') throw new SyntaxError('not a selector')
      return matches.call(this, selector)
    })
    inList(() => h(MenuItem, { focusVisibleClassName: 'keyed' }, () => 'Keyed'))
    row('Keyed').focus()
    await nextTick()
    expect(row('Keyed').classList).not.toContain('keyed')
    vi.restoreAllMocks()
  })

  it('takes its look from its list, then from the theme', () => {
    const themes = defineThemes({ light: darkTheme }, {
      MenuItem: { defaultProps: { color: 'secondary', size: 'sm', dense: true } },
    } satisfies ThemeComponents)
    mountThemed(
      () =>
        h(MenuList, null, () => [
          h(MenuItem, null, () => 'Themed'),
          h(MenuItem, { textColor: 'secondary', divider: true, disableGutters: true }, () => 'Own'),
        ]),
      themes.light
    )
    expect(rulesOf(row('Themed'))).toContain('color:var(--gild-palette-secondary-main)')
    expect(rulesOf(row('Own'))).toContain('color:var(--gild-text-secondary)')
    expect(rulesOf(row('Own'))).toContain('border-bottom-style:solid')
  })

  it('puts its slot overrides on its parts', () => {
    inList(() =>
      h(
        MenuItem,
        {
          shortcut: 'K',
          slotProps: {
            root: { 'data-slot': 'root' },
            startIcon: { 'data-slot': 'icon' },
            label: { 'data-slot': 'label' },
            shortcut: { 'data-slot': 'shortcut' },
          },
        },
        () => 'Parts'
      )
    )
    const parts = [...row('Parts').querySelectorAll<HTMLElement>('[data-slot]')].map(
      (part) => part.dataset.slot
    )
    expect(row('Parts').dataset.slot).toBe('root')
    expect(parts).toEqual(['icon', 'label', 'shortcut'])
  })
})

describe('MenuItem with a note or a control', () => {
  it('describes the row by its note the whole time, in an entry', () => {
    inList(() => h(MenuItem, { disabled: true, note: 'Not yet' }, () => 'Share'))
    const share = row('Share')
    const entry = must(share.parentElement)
    expect(entry.tagName).toBe('LI')
    expect(entry.getAttribute('role')).toBe('none')
    expect(share.tagName).toBe('DIV')
    const description = must(document.getElementById(must(share.getAttribute('aria-describedby'))))
    expect(description.textContent).toBe('Not yet')
  })

  it('sets a control of its own beside the row, hidden from assistive technology unless announced', () => {
    inList(
      () =>
        h(
          MenuItem,
          {
            slotProps: {
              entry: { 'data-slot': 'entry' },
              secondaryAction: { 'data-slot': 'action' },
            },
          },
          { default: () => 'Tab', secondaryAction: () => h('button', { id: 'close' }) }
        ),
      () =>
        h(
          MenuItem,
          { shouldAnnounceSecondaryAction: true },
          { default: () => 'Other', secondaryAction: () => h('button', { id: 'other' }) }
        )
    )
    const action = must(document.querySelector('#close')?.parentElement)
    expect(action.dataset.slot).toBe('action')
    expect(action.getAttribute('aria-hidden')).toBe('true')
    expect(rulesOf(must(action.parentElement))).toContain('display:flex')
    expect(document.querySelector('#other')?.parentElement?.hasAttribute('aria-hidden')).toBe(false)
  })
})

describe('MenuItem with a submenu', () => {
  const mountSubmenu = (props: Record<string, unknown> = {}, onSelect = vi.fn()) =>
    mountThemed(() =>
      h(
        Menu,
        { defaultOpen: true, onSelect },
        {
          trigger: () => h('button', { id: 'trigger' }),
          default: () => [
            h(MenuItem, props, {
              default: () => 'More',
              submenu: () => [
                h(MenuItem, { value: 'a' }, () => 'Alpha'),
                h(MenuItem, { value: 'b' }, () => 'Beta'),
              ],
              secondaryAction: () => h('span', 'x'),
            }),
            h(MenuItem, null, () => 'Sibling'),
          ],
        }
      )
    )

  it('opens its submenu as it takes the focus, and closes it as the focus leaves', async () => {
    mountSubmenu()
    await settle()
    const more = row('More')
    expect(more.getAttribute('aria-haspopup')).toBe('menu')
    // The menu focused its first row as it opened: its submenu is open.
    expect(more.getAttribute('aria-expanded')).toBe('true')
    row('Sibling').focus()
    await settle()
    expect(more.getAttribute('aria-expanded')).toBe('false')
    more.focus()
    await settle()
    expect(more.getAttribute('aria-expanded')).toBe('true')
    const submenu = must(document.getElementById(must(more.getAttribute('aria-controls'))))
    expect(submenu.getAttribute('aria-labelledby')).toBe(more.id)
    expect(must(submenu.parentElement).style.visibility).toBe('visible')
    row('Alpha').focus()
    await settle()
    expect(more.getAttribute('aria-expanded')).toBe('true')
    row('Sibling').focus()
    await settle()
    expect(more.getAttribute('aria-expanded')).toBe('false')
  })

  it('goes in with Right, Enter or Space, and comes back with Left or Escape', async () => {
    mountSubmenu()
    await settle()
    const more = row('More')
    more.focus()
    expect(key(more, 'ArrowRight').defaultPrevented).toBe(true)
    await settle()
    expect(document.activeElement).toBe(row('Alpha'))
    key(row('Alpha'), 'ArrowDown')
    expect(document.activeElement).toBe(row('Beta'))
    // A key of the submenu that does not leave it is its own.
    expect(key(row('Beta'), 'ArrowRight').defaultPrevented).toBe(false)
    key(row('Beta'), 'ArrowLeft')
    await settle()
    expect(document.activeElement).toBe(more)
    expect(more.getAttribute('aria-expanded')).toBe('false')
    key(more, 'Enter')
    await settle()
    expect(document.activeElement).toBe(row('Alpha'))
    key(row('Alpha'), 'Escape')
    await settle()
    expect(document.activeElement).toBe(more)
    // The menu is still open: Escape in a submenu is the submenu's.
    expect(document.querySelector('#trigger')?.getAttribute('aria-expanded')).toBe('true')
  })

  it('swaps the keys right to left', async () => {
    mountSubmenu()
    await settle()
    const more = row('More')
    must(more.closest('[role="menu"]')?.parentElement).setAttribute('dir', 'rtl')
    more.focus()
    key(more, 'ArrowLeft')
    await settle()
    expect(document.activeElement).toBe(row('Alpha'))
    key(row('Alpha'), 'ArrowRight')
    await settle()
    expect(document.activeElement).toBe(more)
  })

  it('is chosen in its submenu, not as a row of its own', async () => {
    const onSelect = vi.fn()
    mountSubmenu({}, onSelect)
    await settle()
    row('More').click()
    expect(onSelect).not.toHaveBeenCalled()
    row('More').focus()
    await settle()
    row('Beta').click()
    await settle()
    expect(onSelect).toHaveBeenCalledWith('b')
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })

  it('opens no submenu while disabled', async () => {
    mountSubmenu({ disabled: true })
    await settle()
    row('More').focus()
    expect(key(row('More'), 'ArrowRight').defaultPrevented).toBe(false)
    await settle()
    expect(row('More').getAttribute('aria-expanded')).toBe('false')
  })

  it('says an empty submenu is empty with its label, as text or a slot', async () => {
    mountThemed(() =>
      h(MenuList, null, () => [
        h(MenuItem, { emptyLabel: 'Soon' }, { default: () => 'Text', submenu: () => [] }),
        h(MenuItem, null, {
          default: () => 'Slot',
          submenu: () => null,
          emptyLabel: () => h('em', 'Later'),
        }),
        h(MenuItem, null, { default: () => 'Bare', submenu: () => [] }),
      ])
    )
    row('Text').focus()
    await settle()
    expect(row('Soon').getAttribute('aria-disabled')).toBe('true')
    row('Slot').focus()
    await settle()
    expect(document.querySelector('em')?.textContent).toBe('Later')
    row('Bare').focus()
    await settle()
    const bare = must(document.getElementById(must(row('Bare').getAttribute('aria-controls'))))
    expect(bare.children).toHaveLength(0)
  })

  it('opens beside its row where there is room, and its own submenus go on that way', async () => {
    mountThemed(() =>
      h(ContextMenu, { isOpen: true, anchorPosition: { top: 20, left: 20 } }, () =>
        h(MenuItem, null, {
          default: () => 'Outer',
          submenu: () =>
            h(MenuItem, null, {
              default: () => 'Inner',
              submenu: () => h(MenuItem, null, () => 'Deep'),
            }),
        })
      )
    )
    await settle()
    must(row('Outer').parentElement).getBoundingClientRect = () => new DOMRect(20, 20, 100, 30)
    row('Outer').focus()
    await settle()
    // Placed again against the row as it is now: beside it, the way it was asked to open.
    window.dispatchEvent(new Event('resize'))
    await settle()
    row('Inner').focus()
    await settle()
    expect(row('Deep')).not.toBeNull()
  })
})

describe('MenuItem in a menu with a bare trigger', () => {
  it('names the list by a trigger it gave an id', async () => {
    mountThemed(() =>
      h(
        Menu,
        { defaultOpen: true },
        { trigger: () => h('button'), default: () => h(MenuItem, null, () => 'Row') }
      )
    )
    await settle()
    const button = must(document.querySelector('button'))
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-labelledby')).toBe(button.id)
  })
})

describe('Submenu', () => {
  const alignOf = async (rect: DOMRect) => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(rect)
    const seen: string[] = []
    const Probe = defineComponent(() => {
      const menu = useMenuContext()
      return () => {
        seen.push(menu.value.align)
        return null
      }
    })
    const anchor = document.createElement('li')
    document.body.append(anchor)
    mountThemed(() =>
      h(Submenu, { anchor: () => anchor, listId: 'sub', labelledBy: 'row' }, () => h(Probe))
    )
    await settle()
    vi.restoreAllMocks()
    return seen.at(-1)
  }

  it('lines its own submenus up the way it opened: on, or flipped for want of room', async () => {
    // Room after the row: it opens there, as asked.
    expect(await alignOf(new DOMRect(20, 20, 100, 30))).toBe('start')
    // A row at the window's far edge: it opens the other way.
    expect(await alignOf(new DOMRect(1000, 20, 24, 30))).toBe('end')
  })
})
