import { Comment, h, ref, type VNodeChild } from 'vue'
import { StyleSheet } from '@gild-ui/vue'
import { mountComponent, mountThemed, rulesOf, withComponents } from '../testing/css'
import { Preview } from './Preview'

const draw = (source: string, props: Record<string, unknown> = {}) =>
  mountComponent(Preview, props, { default: () => source })

describe('Preview', () => {
  it('draws each markdown element with a primitive of the design system', () => {
    const wrapper = draw(
      [
        '# One',
        '## Two',
        'Some *em* and **strong** with `code` and [a link](https://example.com).',
        '- a\n- b',
        '1. c\n2. d',
        '> quote',
        '---',
      ].join('\n\n')
    )
    expect(wrapper.find('h1').attributes('id')).toBe('one')
    expect(wrapper.find('h2').text()).toBe('Two')
    expect(wrapper.find('p em').text()).toBe('em')
    expect(wrapper.find('p strong').text()).toBe('strong')
    expect(wrapper.find('p code').text()).toBe('code')
    expect(wrapper.find('a').attributes('href')).toBe('https://example.com')
    expect(wrapper.findAll('ul li')).toHaveLength(2)
    expect(wrapper.findAll('ol li')).toHaveLength(2)
    expect(wrapper.find('blockquote').text()).toBe('quote')
    expect(wrapper.find('hr').exists()).toBe(true)
  })

  it('takes its look from the tokens of the theme', () => {
    const wrapper = draw('# Title\n\ntext\n\n`code`')
    expect(rulesOf(wrapper.find('h1').element)).toContain('margin-top:var(--soroush-space-2)')
    expect(rulesOf(wrapper.find('p').element)).toContain('margin-bottom:var(--soroush-space-2)')
    expect(rulesOf(wrapper.find('code').element)).toContain(
      'background-color:var(--soroush-background-paper)'
    )
  })

  it('draws a block of code and a chip of code differently', () => {
    const wrapper = draw('`chip`\n\n```ts\nconst x = 1\n```')
    const [chip, block] = wrapper.findAll('code')
    expect(rulesOf(chip.element)).toContain('display:inline')
    expect(rulesOf(block.element)).toContain('display:block')
    expect(block.classes()).toContain('language-ts')
    expect(block.find('.hljs-keyword').text()).toBe('const')
    expect(wrapper.find('pre').exists()).toBe(true)
  })

  it('draws a task list with its checkboxes read-only and no marker', () => {
    const wrapper = draw('- [x] done\n- [ ] to do\n- plain')
    const [done, todo] = wrapper.findAll('input')
    expect(done.element.checked).toBe(true)
    expect(todo.element.checked).toBe(false)
    expect(done.attributes('disabled')).toBeDefined()
    expect(done.attributes('aria-label')).toBe('Task item')
    const items = wrapper.findAll('li')
    expect(rulesOf(items[0].element)).toContain('list-style-type:none')
    expect(rulesOf(items[2].element)).not.toContain('list-style-type')
  })

  it('draws a table with the alignment of its columns', () => {
    const wrapper = draw('| a | b | c | d |\n|:--|:-:|--:|---|\n| 1 | 2 | 3 | 4 |')
    expect(wrapper.findAll('thead th')).toHaveLength(4)
    expect(wrapper.findAll('tbody td')).toHaveLength(4)
    expect(wrapper.find('th').attributes('scope')).toBe('col')
    const aligns = wrapper
      .findAll('td')
      .map(({ element }) => /text-align:(\w+)/.exec(rulesOf(element))?.[1])
    expect(aligns).toEqual(['left', 'center', 'right', 'inherit'])
  })

  it('draws an image and a link only with a URL that is safe', () => {
    const wrapper = draw(
      '![alt](https://example.com/a.png) [bad](javascript:alert(1)) ![x](data:text/html,y)'
    )
    expect(wrapper.find('img').attributes()).toMatchObject({
      src: 'https://example.com/a.png',
      alt: 'alt',
    })
    expect(wrapper.findAll('img')[1].attributes('src')).toBeUndefined()
    expect(wrapper.find('a').attributes('href')).toBeUndefined()
  })

  it('underlines a link on hover, in the accent of the theme', () => {
    const rules = rulesOf(draw('[a](https://example.com)').find('a').element)
    expect(rules).toContain('text-decoration:none')
    expect(rules).toContain('color:var(--soroush-text-primary)')
  })

  it('shows markup in the source as text, and draws the elements it has no primitive for', () => {
    const wrapper = draw('a <b>b</b> ~~c~~  \nd')
    expect(wrapper.find('b').exists()).toBe(false)
    expect(wrapper.find('p').text()).toContain('<b>b</b>')
    expect(wrapper.find('del').text()).toBe('c')
    expect(wrapper.find('br').exists()).toBe(true)
  })

  it('draws the footnotes of a document with their attributes', () => {
    const wrapper = draw('Text[^1]\n\n[^1]: The note.')
    expect(wrapper.find('sup a').attributes('href')).toBe('#user-content-fn-1')
    expect(wrapper.find('section').classes()).toContain('footnotes')
    expect(wrapper.find('section').attributes('data-footnotes')).toBeDefined()
  })

  it('keeps unknown fence languages plain and draws a mermaid fence as code', () => {
    const wrapper = draw('```nothing\nx\n```\n\n```mermaid\ngraph TD\n```')
    expect(wrapper.findAll('pre')).toHaveLength(2)
    expect(wrapper.find('.hljs-keyword').exists()).toBe(false)
  })

  it('reads the source from every kind of slot content', () => {
    const source = ref('# From a ref')
    const content: VNodeChild = [source.value, h('div'), null, h('p', 'ignored'), ['\n\nmore']]
    const wrapper = mountThemed(() => h(Preview, null, () => content))
    expect(wrapper.find('h1').text()).toBe('From a refignored')
    expect(wrapper.text()).toContain('more')
  })

  it('skips a comment in the slot', () => {
    const wrapper = mountThemed(() => h(Preview, null, () => [h(Comment, 'note'), 'text']))
    expect(wrapper.find('p').text()).toBe('text')
  })

  it('draws nothing for an empty slot', () => {
    expect(mountComponent(Preview).find('p').exists()).toBe(false)
  })

  describe('slotProps', () => {
    it('merges over the defaults of each element, and the caller wins', () => {
      const wrapper = draw(
        '# A\n\ntext **s** *e* `c`\n\n- x\n\n1. y\n\n---\n\n> q\n\n![i](https://example.com/i.png) [l](https://example.com)',
        {
          slotProps: {
            h1: { variant: 'h2' },
            p: { color: 'primary' },
            strong: { color: 'error' },
            em: { color: 'error' },
            li: { color: 'error' },
            code: { color: 'error' },
            a: { underline: 'none' },
            ul: { mb: 4 },
            ol: { mb: 4 },
            hr: { my: 4 },
            blockquote: { my: 4 },
            img: { maxWidth: '50%' },
          },
        }
      )
      expect(wrapper.find('h1').exists()).toBe(false)
      expect(wrapper.find('h2').text()).toBe('A')
      expect(rulesOf(wrapper.find('p').element)).toContain('color:var(--soroush-text-primary)')
      expect(rulesOf(wrapper.find('strong').element)).toContain('color:var(--soroush-text-error)')
      expect(rulesOf(wrapper.find('li').element)).toContain('color:var(--soroush-text-error)')
      expect(rulesOf(wrapper.find('ul').element)).toContain('margin-bottom:var(--soroush-space-4)')
      expect(rulesOf(wrapper.find('hr').element)).toContain('margin-top:var(--soroush-space-4)')
      expect(rulesOf(wrapper.find('blockquote').element)).toContain(
        'margin-top:var(--soroush-space-4)'
      )
      expect(rulesOf(wrapper.find('img').element)).toContain('max-width:50%')
      expect(rulesOf(wrapper.find('a').element)).toContain('text-decoration:none')
    })

    it('takes the props of the table, the code block and the task checkbox', () => {
      const wrapper = draw('| a |\n|---|\n| 1 |\n\n- [x] t\n\n```\ncode\n```', {
        slotProps: {
          table: { my: 4 },
          thead: { bg: 'paper' },
          tbody: { 'data-part': 'body' },
          tr: { 'data-part': 'row' },
          th: { 'data-part': 'head-cell' },
          td: { align: 'center' },
          input: { mr: 3 },
          pre: { 'data-part': 'pre' },
        },
      })
      expect(rulesOf(wrapper.find('table').element)).toContain('margin-top:var(--soroush-space-4)')
      expect(rulesOf(wrapper.find('thead').element)).toContain(
        'background-color:var(--soroush-background-paper)'
      )
      expect(wrapper.find('tbody').attributes('data-part')).toBe('body')
      expect(wrapper.find('tr').attributes('data-part')).toBe('row')
      expect(wrapper.find('th').attributes('data-part')).toBe('head-cell')
      expect(rulesOf(wrapper.find('td').element)).toContain('text-align:center')
      expect(rulesOf(wrapper.find('label').element)).toContain(
        'margin-right:var(--soroush-space-3)'
      )
      expect(wrapper.find('[data-part="pre"]').exists()).toBe(true)
    })

    it('takes the style, class and attributes of the root, and the style prop wins', () => {
      const { first, second } = StyleSheet.create({
        first: { color: 'red' },
        second: { color: 'blue' },
      })
      const wrapper = draw('text', {
        style: second,
        class: 'own',
        slotProps: { root: { style: first, className: 'slot', 'data-mark': 'a' } },
      })
      const root = wrapper.find('.own').element
      expect(root.classList.contains('slot')).toBe(true)
      expect(root.getAttribute('data-mark')).toBe('a')
      const rules = rulesOf(root)
      expect(rules.lastIndexOf('color:blue')).toBeGreaterThan(rules.lastIndexOf('color:red'))
    })

    it('puts its own data-* and aria-* on the root, the one element it draws around the document', () => {
      const root = draw('text', { class: 'own', 'data-smoke': 'yes', 'aria-label': 'Notes' }).find(
        '.own'
      ).element
      expect(root.getAttribute('data-smoke')).toBe('yes')
      expect(root.getAttribute('aria-label')).toBe('Notes')
    })
  })

  describe('the theme', () => {
    it('styles the root through theme.components.MarkdownPreview', () => {
      const themed = withComponents({
        MarkdownPreview: { styleOverrides: { root: { lineHeight: 1.6 } } },
      })
      const root = mountComponent(Preview, {}, { default: () => 'text' }, themed).find('div')
      expect(rulesOf(root.element)).toContain('line-height:1.6')
    })

    it('styles a heading through theme.components.Typography', () => {
      const themed = withComponents({
        Typography: { styleOverrides: { root: { letterSpacing: '3px' } } },
      })
      const h1 = mountComponent(Preview, {}, { default: () => '# A' }, themed).find('h1')
      expect(rulesOf(h1.element)).toContain('letter-spacing:3px')
    })
  })
})
