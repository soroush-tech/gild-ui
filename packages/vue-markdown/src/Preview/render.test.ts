import { h } from 'vue'
import { mountThemed } from '../testing/css'
import { renderNodes } from './render'

describe('renderNodes', () => {
  it('draws what a tree of markdown has, and nothing for a node that is not text or an element', () => {
    const wrapper = mountThemed(() =>
      h(
        'div',
        renderNodes(
          [
            { type: 'comment', value: 'ignored' },
            { type: 'text', value: 'text' },
            { type: 'element', tagName: 'p', properties: {}, children: [] },
          ],
          { slotProps: {}, accent: 'primary' }
        )
      )
    )
    expect(wrapper.text()).toBe('text')
    expect(wrapper.findAll('p')).toHaveLength(1)
  })
})
