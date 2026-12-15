import { createTextVNode, h, nextTick, ref } from 'vue'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { NavGroup } from './NavGroup'

const link = (name: string) => h('a', { href: `/${name}/` }, name)

describe('NavGroup', () => {
  it('is a section named by its heading, over a list of its links', () => {
    const wrapper = mountComponent(
      NavGroup,
      {},
      { label: () => 'Components', default: () => [link('a'), link('b')] }
    )
    const section = wrapper.find('section')
    const heading = section.find('h2')
    expect(heading.text()).toBe('Components')
    expect(section.attributes('aria-labelledby')).toBe(heading.attributes('id'))
    expect(rulesOf(heading.element)).toContain('padding:var(--gild-space-1) var(--gild-space-2)')
    const list = section.find('ul')
    expect(rulesOf(list.element)).toContain('list-style:none')
    expect(list.findAll('li > a').map((item) => item.text())).toEqual(['a', 'b'])
  })

  it('puts each link of a v-for, and a text, in a list item of its own', () => {
    const wrapper = mountComponent(
      NavGroup,
      {},
      {
        label: () => 'Docs',
        default: () => [
          [link('a'), link('b')],
          'plain',
          createTextVNode('text'),
          createTextVNode(''),
          '',
          false,
          null,
        ],
      }
    )
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['a', 'b', 'plain', 'text'])
  })

  it('leaves out comments and empty text', () => {
    const wrapper = mountThemed(() =>
      h(
        {
          components: { NavGroup },
          template: `<NavGroup><template #label>Docs</template><a v-for="name in ['a', 'b']" :key="name" href="/">{{ name }}</a><a v-if="false" href="/">c</a>{{ '' }}</NavGroup>`,
        },
        {}
      )
    )
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['a', 'b'])
  })

  it('has an empty list without links', () => {
    expect(mountComponent(NavGroup, {}, { label: () => 'Empty' }).findAll('li')).toHaveLength(0)
  })

  it('is a details when it folds, its name the summary', () => {
    const wrapper = mountComponent(
      NavGroup,
      { isCollapsible: true },
      { label: () => 'Folding', default: () => link('a') }
    )
    const details = wrapper.find('details')
    expect(details.attributes('open')).toBeUndefined()
    expect(details.find('summary').text()).toBe('Folding')
    expect(rulesOf(details.find('summary').element)).toContain('list-style:none')
    expect(wrapper.find('h2').exists()).toBe(false)
  })

  it('is open while isOpen, and folds again when it is not', async () => {
    const isOpen = ref(true)
    const wrapper = mountThemed(() =>
      h(
        NavGroup,
        { 'is-collapsible': true, isOpen: isOpen.value },
        { label: () => 'Folding', default: () => link('a') }
      )
    )
    expect(wrapper.find('details').attributes('open')).toBe('')
    isOpen.value = false
    await nextTick()
    expect(wrapper.find('details').attributes('open')).toBeUndefined()
  })

  it('passes its other attributes to its root, and overrides its slots', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const wrapper = mountComponent(
      NavGroup,
      {
        'data-testid': 'group',
        class: 'mine',
        style: sheet.own,
        slotProps: {
          root: { 'data-root': 'r' },
          label: { 'data-label': 'l' },
          list: { 'data-list': 'li' },
        },
      },
      { label: () => 'Docs', default: () => link('a') }
    )
    const root = wrapper.find('[data-testid="group"]')
    expect(root.element.tagName).toBe('SECTION')
    expect(root.classes()).toContain('mine')
    expect(root.attributes('data-root')).toBe('r')
    expect(rulesOf(root.element)).toContain('opacity:0.5')
    expect(wrapper.find('h2').attributes('data-label')).toBe('l')
    expect(wrapper.find('ul').attributes('data-list')).toBe('li')
    // Its own props are not attributes.
    const folding = mountComponent(
      NavGroup,
      { isCollapsible: true, slotProps: { label: { 'data-label': 'l' } } },
      { label: () => 'Docs' }
    )
    expect(folding.find('summary').attributes('data-label')).toBe('l')
    expect(folding.find('details').attributes('iscollapsible')).toBeUndefined()
  })
})
