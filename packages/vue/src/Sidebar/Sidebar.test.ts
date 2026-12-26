import { h, nextTick } from 'vue'
import { StyleSheet } from '../styled'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

const nav = (wrapper: ReturnType<typeof mountComponent>) => wrapper.find('nav')
const rail = (wrapper: ReturnType<typeof mountComponent>) =>
  must(nav(wrapper).element.firstElementChild)

describe('Sidebar', () => {
  it('is a named nav landmark around a collapsed rail', () => {
    const wrapper = mountComponent(
      Sidebar,
      { 'aria-label': 'Primary' },
      { default: () => h('span', { 'data-child': '' }) }
    )
    expect(nav(wrapper).attributes('aria-label')).toBe('Primary')
    const landmark = rulesOf(nav(wrapper).element)
    expect(landmark).toContain('min-height:0')
    // A grid of the rail's column and the panel's: the browser moves the rail's.
    expect(landmark).toContain('display:grid')
    expect(landmark).toContain('grid-template-areas:"rail panel"')
    expect(landmark).toContain('grid-template-columns:3.5rem auto')
    expect(landmark).toContain('transition:grid-template-columns 200ms ease')
    const rules = rulesOf(rail(wrapper))
    expect(rules).not.toContain('width:')
    expect(rules).toContain('grid-area:rail')
    expect(rules).toContain('overflow-x:hidden')
    expect(rules).toContain('flex-direction:column')
    expect(rail(wrapper).querySelector('[data-child]')).not.toBeNull()
    // The rail's own props are not attributes.
    expect(rail(wrapper).getAttribute('railLayout')).toBeNull()
    expect(nav(wrapper).findAll('section')).toHaveLength(0)
  })

  it('opens to its expanded width, and hugs the right edge', () => {
    const wrapper = mountComponent(Sidebar, {
      'aria-label': 'Primary',
      isOpen: true,
      anchor: 'right',
      expandedWidth: '20rem',
    })
    expect(rulesOf(nav(wrapper).element)).toContain('grid-template-columns:auto 20rem')
    expect(rulesOf(nav(wrapper).element)).toContain('grid-template-areas:"panel rail"')
    // The root's own props are not attributes.
    expect(nav(wrapper).attributes('anchor')).toBeUndefined()
  })

  it('is a stacked rail of one width', () => {
    const wrapper = mountComponent(Sidebar, { 'aria-label': 'Primary', layout: 'stacked' })
    expect(rulesOf(nav(wrapper).element)).toContain('grid-template-columns:5.5rem auto')
    expect(rulesOf(nav(wrapper).element)).not.toContain('transition')
    expect(rulesOf(rail(wrapper))).toContain('align-items:center')
  })

  it('renders a panel given in place, with its props, and no port target', () => {
    const sheet = StyleSheet.create({ panel: { opacity: 0.5 } })
    const wrapper = mountComponent(
      Sidebar,
      {
        'aria-label': 'Docs',
        hasPanel: true,
        panelWidth: '20rem',
        panelProps: { as: 'aside', class: 'mine', style: sheet.panel, 'data-panel': 'p' },
        slotProps: { panel: { className: 'slot' } },
      },
      { panel: () => h('p', 'Tree') }
    )
    const panels = wrapper.findAll('aside')
    expect(panels).toHaveLength(1)
    expect(panels[0].text()).toBe('Tree')
    expect(panels[0].attributes('data-panel')).toBe('p')
    expect(panels[0].classes()).toEqual(expect.arrayContaining(['mine', 'slot']))
    expect(rulesOf(panels[0].element)).toContain('width:20rem')
    expect(rulesOf(panels[0].element)).toContain('opacity:0.5')
    expect(panels[0].attributes('id')).toBeUndefined()
  })

  it('ports the selected item content into the panel, named after it', async () => {
    const wrapper = mountThemed(() =>
      h(
        Sidebar,
        { 'aria-label': 'Editor', hasPanel: true },
        {
          default: () => [
            h(
              SidebarItem,
              { icon: 'folder', label: 'Directory', isSelected: true },
              { default: () => h('p', { 'data-content': '' }, 'Files') }
            ),
            h(SidebarItem, { icon: 'terminal', label: 'Terminal' }),
            h(SidebarItem, { icon: 'search', label: 'Search' }, { default: () => 'Find' }),
          ],
        }
      )
    )
    await nextTick()
    await nextTick()
    const panel = wrapper.find('section')
    expect(panel.attributes('aria-label')).toBe('Directory')
    expect(panel.find('[data-content]').text()).toBe('Files')
    expect(rulesOf(panel.element)).toContain('width:18rem')
    const [item] = wrapper
      .findAll('[aria-label="Directory"]')
      .filter((found) => found.element.tagName === 'DIV')
    expect(item.attributes('aria-controls')).toBe(panel.attributes('id'))
    expect(item.attributes('aria-expanded')).toBe('true')
    const search = wrapper.find('[aria-label="Search"]')
    expect(search.attributes('aria-expanded')).toBe('false')
    expect(search.attributes('aria-controls')).toBeUndefined()
    wrapper.unmount()
  })

  it('overrides its slots, then its style and class', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, rail: { color: 'red' } })
    const wrapper = mountComponent(Sidebar, {
      'aria-label': 'Primary',
      class: 'mine',
      style: sheet.own,
      bg: 'paper',
      slotProps: { root: { 'data-root': 'r' }, rail: { style: sheet.rail, 'data-rail': '' } },
    })
    expect(nav(wrapper).classes()).toContain('mine')
    expect(nav(wrapper).attributes('data-root')).toBe('r')
    expect(rulesOf(nav(wrapper).element)).toContain('opacity:0.5')
    expect(rail(wrapper).hasAttribute('data-rail')).toBe(true)
    expect(rulesOf(rail(wrapper))).toContain('color:red')
  })
})
