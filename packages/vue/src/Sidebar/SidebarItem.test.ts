import { h, nextTick, ref } from 'vue'
import { StyleSheet } from '../styled'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

const inRail = (railProps: Record<string, unknown>, ...items: (() => unknown)[]) =>
  mountThemed(() =>
    h(
      Sidebar,
      { 'aria-label': 'Rail', ...railProps },
      { default: () => items.map((item) => item()) }
    )
  )
const item = (wrapper: ReturnType<typeof mountThemed>, label: string) =>
  wrapper.findAll(`[aria-label="${label}"]`).filter((found) => found.element.tagName !== 'NAV')[0]

describe('SidebarItem', () => {
  it('is a pressable icon, named by its label, its label hidden while the rail is closed', () => {
    const wrapper = mountComponent(SidebarItem, { icon: 'folder', label: 'Directory' })
    const root = wrapper.find('[aria-label="Directory"]')
    expect(root.attributes()).toMatchObject({ role: 'button', 'aria-pressed': 'false' })
    expect(root.find('svg').exists()).toBe(true)
    expect(root.text()).toBe('')
    const rules = rulesOf(root.element)
    expect(rules).toContain('justify-content:flex-start')
    expect(rules).toContain('white-space:nowrap')
    // Its own props are not attributes.
    expect(root.attributes('itemvariant')).toBeUndefined()
    expect(root.attributes('anchor')).toBeUndefined()
  })

  it('shows its label, or its content, in an open rail, away from the anchored edge', () => {
    const wrapper = inRail(
      { isOpen: true, anchor: 'right', variant: 'outlined' },
      () => h(SidebarItem, { icon: 'folder', label: 'Directory' }),
      () => h(SidebarItem, { icon: 'terminal', label: 'Terminal' }, { default: () => h('b', '3') })
    )
    const directory = item(wrapper, 'Directory')
    expect(directory.text()).toBe('Directory')
    expect(rulesOf(directory.element)).toContain('justify-content:flex-end')
    expect(rulesOf(directory.element)).toContain(
      'border:var(--gild-border-widths-thin) solid var(--gild-border-light)'
    )
    expect(rulesOf(directory.find('span').element)).toContain('flex-direction:row-reverse')
    expect(item(wrapper, 'Terminal').find('b').text()).toBe('3')
    wrapper.unmount()
  })

  it('fills the selected item, and emits click then select on a press', async () => {
    const order: string[] = []
    const wrapper = mountComponent(SidebarItem, {
      icon: 'folder',
      label: 'Directory',
      isSelected: true,
      variant: 'plain',
      onClick: () => order.push('click'),
      onSelect: () => order.push('select'),
    })
    const root = wrapper.find('[aria-label="Directory"]')
    expect(root.attributes('aria-pressed')).toBe('true')
    expect(rulesOf(root.element)).toContain('color:var(--gild-palette-primary-main)')
    await root.trigger('click')
    expect(order).toEqual(['click', 'select'])
    const filled = mountComponent(SidebarItem, { icon: 'home', label: 'Home', isSelected: true })
    expect(rulesOf(filled.find('[aria-label="Home"]').element)).toContain('background-color:')
  })

  it('pads by its size, which its Pressable does not take for a width and a height', () => {
    const wrapper = mountComponent(SidebarItem, { icon: 'folder', label: 'Directory', size: 'lg' })
    const rules = rulesOf(wrapper.find('[aria-label="Directory"]').element)
    expect(rules).not.toContain('width:lg')
    expect(rules).not.toContain('height:lg')
    expect(wrapper.find('[aria-label="Directory"]').attributes('size')).toBeUndefined()
  })

  it('presses nothing while disabled', async () => {
    const onSelect = vi.fn()
    const wrapper = mountComponent(SidebarItem, {
      icon: 'home',
      label: 'Home',
      disabled: true,
      onSelect,
    })
    await wrapper.find('[aria-label="Home"]').trigger('click')
    expect(onSelect).not.toHaveBeenCalled()
    expect(wrapper.find('[aria-label="Home"]').attributes('aria-disabled')).toBe('true')
  })

  it('is a link with href, the current page marked by the caller', () => {
    const wrapper = mountComponent(SidebarItem, {
      icon: 'home',
      label: 'Home',
      href: '/',
      'aria-current': 'page',
      'aria-pressed': undefined,
    })
    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/')
    expect(link.attributes('aria-current')).toBe('page')
    expect(link.attributes('aria-pressed')).toBeUndefined()
  })

  it('stacks its label under its icon on a pill in a stacked rail', () => {
    const wrapper = inRail(
      { layout: 'stacked' },
      () => h(SidebarItem, { icon: 'home', label: 'Home', isSelected: true }),
      () => h(SidebarItem, { icon: 'search', label: 'Search' }, { default: () => 'Find' })
    )
    const home = item(wrapper, 'Home')
    expect(home.text()).toBe('Home')
    const pill = home.find('[data-sidebar-pill]')
    expect(pill.attributes('data-sidebar-pill')).toBe('true')
    expect(rulesOf(pill.element)).toContain('border-radius:1rem')
    expect(rulesOf(pill.element)).toContain('background-color:')
    expect(rulesOf(home.element)).toContain('justify-content:center')
    expect(item(wrapper, 'Search').text()).toBe('Find')
    wrapper.unmount()
  })

  it('hands the panel and its name from one item to the next, and back to none', async () => {
    const selected = ref<string | null>('Directory')
    const wrapper = mountThemed(() =>
      h(
        Sidebar,
        { 'aria-label': 'Editor', hasPanel: true },
        {
          default: () =>
            ['Directory', 'Terminal'].map((label) =>
              h(
                SidebarItem,
                { key: label, icon: 'folder', label, isSelected: selected.value === label },
                { default: () => h('p', `${label} content`) }
              )
            ),
        }
      )
    )
    await nextTick()
    await nextTick()
    const panel = () => wrapper.find('section')
    expect(panel().attributes('aria-label')).toBe('Directory')
    // Its content is in the panel, not in its row: the row shows the label.
    expect(item(wrapper, 'Directory').text()).toBe('')
    expect(item(wrapper, 'Terminal').attributes('aria-expanded')).toBe('false')
    expect(item(wrapper, 'Terminal').attributes('aria-controls')).toBeUndefined()

    selected.value = 'Terminal'
    await nextTick()
    await nextTick()
    expect(panel().attributes('aria-label')).toBe('Terminal')
    expect(panel().text()).toBe('Terminal content')

    selected.value = 'Directory'
    await nextTick()
    await nextTick()
    expect(panel().attributes('aria-label')).toBe('Directory')

    selected.value = null
    await nextTick()
    await nextTick()
    expect(panel().attributes('aria-label')).toBeUndefined()
    expect(panel().text()).toBe('')
    wrapper.unmount()
  })

  it('clears the panel name when the porting item goes', async () => {
    const isShown = ref(true)
    const wrapper = mountThemed(() =>
      h(
        Sidebar,
        { 'aria-label': 'Editor', hasPanel: true },
        {
          default: () =>
            isShown.value &&
            h(
              SidebarItem,
              { icon: 'folder', label: 'Directory', isSelected: true },
              { default: () => 'Files' }
            ),
        }
      )
    )
    await nextTick()
    await nextTick()
    expect(wrapper.find('section').attributes('aria-label')).toBe('Directory')
    isShown.value = false
    await nextTick()
    expect(wrapper.find('section').attributes('aria-label')).toBeUndefined()
    wrapper.unmount()
  })

  it('overrides its slots, then its style and class', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, pill: { color: 'red' } })
    const wrapper = inRail({ layout: 'stacked' }, () =>
      h(SidebarItem, {
        icon: 'home',
        label: 'Home',
        class: 'mine',
        style: sheet.own,
        slotProps: { root: { 'data-root': 'r' }, pill: { style: sheet.pill } },
      })
    )
    const home = item(wrapper, 'Home')
    expect(home.classes()).toContain('mine')
    expect(home.attributes('data-root')).toBe('r')
    expect(rulesOf(home.element)).toContain('opacity:0.5')
    expect(rulesOf(home.find('[data-sidebar-pill]').element)).toContain('color:red')
    wrapper.unmount()
  })
})
