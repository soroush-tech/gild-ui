import { Fragment, h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Breadcrumbs } from './Breadcrumbs'

const nine = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth']
const spans = (names: string[]) => () => names.map((name) => h('span', { key: name }, name))

const trail = (names: string[], props: Record<string, unknown> = {}, theme?: typeof darkTheme) =>
  mountComponent(
    Breadcrumbs,
    { 'aria-label': 'Breadcrumb', expandLabel: 'Show path', ...props },
    { default: spans(names) },
    theme
  )

type Wrapper = ReturnType<typeof trail>
const list = (wrapper: Wrapper) => wrapper.find('ol')
// The separators are aria-hidden, so the list items assistive technology sees are the crumbs.
const crumbs = (wrapper: Wrapper) => wrapper.findAll('li:not([aria-hidden])')

describe('Breadcrumbs', () => {
  it('is a navigation landmark of crumbs, an aria-hidden separator between two', () => {
    const wrapper = trail(['first', 'second'])
    const nav = wrapper.find('nav')
    expect(nav.attributes('aria-label')).toBe('Breadcrumb')
    expect(rulesOf(nav.element)).toContain('color:var(--gild-text-secondary)')
    expect(rulesOf(list(wrapper).element)).toContain('flex-wrap:wrap')
    expect(crumbs(wrapper)).toHaveLength(2)
    expect(list(wrapper).text()).toBe('first/second')
    const separators = wrapper.findAll('li[aria-hidden="true"]')
    expect(separators).toHaveLength(1)
    expect(rulesOf(separators[0].element)).toContain('margin-inline:var(--gild-space-1)')
  })

  it('collapses past maxItems to its first and last crumbs and a button between them', () => {
    const wrapper = trail(nine)
    expect(crumbs(wrapper)).toHaveLength(3)
    expect(list(wrapper).text()).toBe('first//ninth')
    const button = wrapper.find('button')
    expect(button.attributes()).toMatchObject({ type: 'button', 'aria-label': 'Show path' })
    expect(button.find('svg').exists()).toBe(true)
  })

  it('shows the whole trail when the button is pressed, focus moving to its first link', async () => {
    const wrapper = mountComponent(
      Breadcrumbs,
      { 'aria-label': 'Breadcrumb', expandLabel: 'Show path' },
      {
        default: () => [
          h('a', { href: '#first' }, 'first'),
          ...nine.slice(1).map((name) => h('span', { key: name }, name)),
        ],
      }
    )
    await wrapper.find('button').trigger('click')
    await nextTick()
    expect(crumbs(wrapper)).toHaveLength(9)
    expect(document.activeElement).toBe(wrapper.find('a').element)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('opens with nothing to focus, and moves no focus on a later update', async () => {
    const separator = ref('/')
    const wrapper = mountThemed(() =>
      h(
        Breadcrumbs,
        { separator: separator.value },
        { default: () => nine.map((name) => h('span', name)) }
      )
    )
    await wrapper.find('button').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(document.body)
    separator.value = '>'
    await nextTick()
    expect(wrapper.find('ol').text()).toBe(nine.join('>'))
    expect(document.activeElement).toBe(document.body)
  })

  it('draws an empty trail without crumbs', () => {
    const wrapper = mountComponent(Breadcrumbs)
    expect(wrapper.find('ol').element.children).toHaveLength(0)
  })

  it('shows every crumb when the crumbs before and after the button would cover them all', () => {
    const wrapper = trail(['first', 'second', 'third', 'fourth'], {
      maxItems: 3,
      itemsBeforeCollapse: 2,
      itemsAfterCollapse: 2,
    })
    expect(list(wrapper).text()).toBe('first/second/third/fourth')
  })

  it('keeps as many crumbs before and after the button as it is told', () => {
    const wrapper = trail(nine, { maxItems: 4, itemsBeforeCollapse: 2, itemsAfterCollapse: 2 })
    expect(list(wrapper).text()).toBe('first/second//eighth/ninth')
  })

  it('takes a separator of text, or a slot of its own, and mirrors an icon separator', () => {
    expect(list(trail(['first', 'second'], { separator: '>' })).text()).toBe('first>second')
    const wrapper = mountComponent(
      Breadcrumbs,
      {},
      { default: spans(['first', 'second']), separator: () => h('svg', { 'data-chevron': '' }) }
    )
    const separator = must(wrapper.find('[data-chevron]').element.parentElement)
    expect(separator.getAttribute('aria-hidden')).toBe('true')
    expect(list(wrapper).text()).toBe('firstsecond')
  })

  it('puts an icon of its own in the button', () => {
    const wrapper = mountComponent(
      Breadcrumbs,
      { maxItems: 2 },
      {
        default: spans(['first', 'second', 'third']),
        collapsedIcon: () => h('svg', { 'data-first-page': '' }),
      }
    )
    expect(wrapper.find('button [data-first-page]').exists()).toBe(true)
  })

  it('is a Typography: its color and typography reach the root, and as changes the element', () => {
    const wrapper = trail(['first'], { as: 'div', color: 'error', typography: 'caption' })
    const root = wrapper.find('div')
    expect(root.find('ol').exists()).toBe(true)
    const rules = rulesOf(root.element)
    expect(rules).toContain('color:var(--gild-text-error)')
    expect(rules).toContain('font-size:var(--gild-font-sizes-0)')
  })

  it('skips what is not an element, and opens fragments', () => {
    const wrapper = mountComponent(
      Breadcrumbs,
      {},
      {
        default: () => [
          h('span', 'first'),
          null,
          'text',
          h(Fragment, [h('span', 'second'), h('span', 'third')]),
        ],
      }
    )
    expect(crumbs(wrapper)).toHaveLength(3)
    expect(list(wrapper).text()).toBe('first/second/third')
  })

  it("takes the theme's defaults - its separator, collapse, label and color - and its own props win", () => {
    const themes = defineThemes({ light: darkTheme }, {
      Breadcrumbs: {
        defaultProps: {
          separator: '>',
          maxItems: 2,
          itemsBeforeCollapse: 1,
          itemsAfterCollapse: 1,
          expandLabel: 'Afficher le chemin',
          color: 'primary',
        },
      },
    } satisfies ThemeComponents)
    const themed = mountComponent(
      Breadcrumbs,
      {},
      { default: spans(['first', 'second', 'third']) },
      themes.light
    )
    expect(themed.find('button').attributes('aria-label')).toBe('Afficher le chemin')
    expect(list(themed).text()).toBe('first>>third')
    expect(rulesOf(themed.find('nav').element)).toContain('color:var(--gild-text-primary)')
    const own = mountComponent(
      Breadcrumbs,
      { separator: '-', maxItems: 8, color: 'secondary' },
      { default: spans(['first', 'second', 'third']) },
      themes.light
    )
    expect(list(own).text()).toBe('first-second-third')
    expect(rulesOf(own.find('nav').element)).toContain('color:var(--gild-text-secondary)')
  })

  it('puts the style, class name and attributes of each slot on its element', () => {
    const sheet = StyleSheet.create({ mark: { opacity: 0.5 } })
    const mark = (name: string) => ({
      className: name,
      style: sheet.mark,
      'data-mark': name,
      'aria-details': name,
    })
    const wrapper = trail(['first', 'second', 'third'], {
      maxItems: 2,
      slotProps: {
        root: mark('root'),
        list: mark('list'),
        item: mark('item'),
        separator: mark('separator'),
        collapsed: mark('collapsed'),
        collapsedIcon: mark('icon'),
      },
    })
    const button = wrapper.find('button')
    for (const [element, name] of [
      [wrapper.find('nav').element, 'root'],
      [list(wrapper).element, 'list'],
      [crumbs(wrapper)[0].element, 'item'],
      [wrapper.find('li[aria-hidden]').element, 'separator'],
      [button.element, 'collapsed'],
      [must(button.element.firstElementChild), 'icon'],
    ] as const) {
      expect(element.classList).toContain(name)
      expect(element.getAttribute('data-mark')).toBe(name)
      expect(element.getAttribute('aria-details')).toBe(name)
      expect(rulesOf(element)).toContain('opacity:0.5')
    }
  })

  it('lets the style win over slotProps.root.style, and joins the classes', () => {
    const sheet = StyleSheet.create({ slot: { opacity: 0.5 }, own: { opacity: 0.25 } })
    const root = trail(['first'], {
      class: 'own',
      style: sheet.own,
      slotProps: { root: { className: 'slot', style: sheet.slot } },
    }).find('nav')
    expect(root.classes()).toEqual(expect.arrayContaining(['slot', 'own']))
    const rules = rulesOf(root.element)
    expect(rules.lastIndexOf('opacity:0.25')).toBeGreaterThan(rules.lastIndexOf('opacity:0.5'))
  })
})
