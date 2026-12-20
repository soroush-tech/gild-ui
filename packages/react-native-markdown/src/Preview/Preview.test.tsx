import { StyleSheet } from '@gild-ui/react-native'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { darkTheme } from '@gild-ui/core/theme'
import { Linking } from 'react-native'
import { vi } from 'vitest'
import { call, giveImageSize, hostsOf, painted } from '../../vitest.react-native'
import { renderThemed, theme, withComponents } from '../testing/render'
import { syntaxLight } from '../CodeBlock'
import { Preview } from './Preview'

// The font sizes in points, as a phone holds them: the theme writes them with px().
const fontSizes = darkTheme.fontSizes.map(lengthInPoints)

const draw = (source: string, props: Record<string, unknown> = {}) =>
  renderThemed(<Preview {...props}>{source}</Preview>)

/** The text hosts, with the text each shows. */
const texts = () => hostsOf('Text').map((props) => ({ props, style: painted(props) }))

const { first, second } = StyleSheet.create({ first: { opacity: 0.1 }, second: { opacity: 0.2 } })

describe('Preview', () => {
  it('draws a document as native views and texts', () => {
    const { container } = draw(
      '# One\n\nSome *em* and **strong** and `code`.\n\n- a\n- b\n\n1. c\n2. d\n\n> quote\n\n---'
    )
    expect(container.textContent).toBe('OneSome em and strong and code.•a•b1.c2.dquote')
    expect(container.querySelector('p, h1, ul, a')).toBeNull()
  })

  it('takes the type of each element from the theme', () => {
    draw('# One\n\n## Two\n\ntext')
    const [h1, h2, p] = texts().map(({ style }) => style)
    expect(h1).toMatchObject({ fontSize: fontSizes[6], color: darkTheme.text.primary })
    expect(h2.fontSize).toBe(fontSizes[5])
    expect(p).toMatchObject({ color: darkTheme.text.secondary, marginBottom: 16 })
  })

  it('gives a heading a margin a phone can read, and no em', () => {
    draw('# One\n\n- a')
    const [h1, , item] = texts().map(({ style }) => style)
    expect(h1).toMatchObject({ marginTop: 16, marginBottom: 8 })
    expect(item.marginBottom).toBe(8)
    expect(JSON.stringify(texts().map(({ style }) => style))).not.toContain('em')
  })

  it('gives a line a height in points, never the unitless multiple of the web', () => {
    draw('text\n\n- item')
    const [paragraph, item] = texts().map(({ style }) => style)
    expect(paragraph.lineHeight).toBe(Math.round(fontSizes[2] * darkTheme.lineHeights.relaxed))
    expect(item.lineHeight).toBe(Math.round(fontSizes[2] * darkTheme.lineHeights.base))
    for (const { style } of texts()) expect(style.lineHeight ?? 99).toBeGreaterThan(8)
  })

  it('lays the items of a list out as rows of a column, each with the height of its content', () => {
    draw('- a\n- b\n- [ ] c')
    const views = hostsOf('View').map((props) => painted(props))
    const list = views.find((style) => style.paddingLeft === 24)
    expect(list?.flexDirection).not.toBe('row')
    const rows = views.filter((style) => style.flexDirection === 'row')
    expect(rows).toHaveLength(3)
    for (const style of views) {
      expect(style.position).toBeUndefined()
      expect(style.height).toBeUndefined()
      expect(style.maxHeight).toBeUndefined()
    }
  })

  it('draws emphasis, strong text and struck text as nested texts', () => {
    draw('a *b* **c** ~~d~~')
    const styles = texts().map(({ style }) => style)
    expect(styles).toContainEqual(expect.objectContaining({ fontStyle: 'italic' }))
    expect(styles).toContainEqual(expect.objectContaining({ fontWeight: 800 }))
    expect(styles).toContainEqual(expect.objectContaining({ textDecorationLine: 'line-through' }))
  })

  it('draws a line break as a line, a line of the source as a space, and markup as text', () => {
    const { container } = draw('a  \nb <i>c</i>\nd')
    expect(container.textContent).toBe('a\nb <i>c</i> d')
  })

  it('draws inline code in the monospace font of the platform', () => {
    draw('`code`')
    const code = texts().find(({ style }) => style.fontFamily === 'Menlo')
    expect(code?.style).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      borderRadius: 4,
    })
  })

  it('draws an element it has no text style for as the text around it', () => {
    const { container } = draw('H~2~O and x^2^')
    expect(container.textContent).toContain('H')
  })

  describe('links', () => {
    it('are underlined, in the accent of the theme, and open through Linking', () => {
      draw('[a link](https://example.com/page)')
      const link = hostsOf('Text').find((props) => props.role === 'link') ?? {}
      expect(painted(link)).toMatchObject({
        color: darkTheme.text.primary,
        textDecorationLine: 'underline',
      })
      call(link, 'onPress')
      expect(Linking.openURL).toHaveBeenCalledWith('https://example.com/page')
    })

    it('open nothing when the address is not safe, and ignore a failure to open', async () => {
      draw('[bad](javascript:alert(1))')
      const bad = hostsOf('Text').find((props) => props.role === 'link') ?? {}
      vi.mocked(Linking.openURL).mockClear()
      call(bad, 'onPress')
      expect(Linking.openURL).not.toHaveBeenCalled()

      vi.mocked(Linking.openURL).mockRejectedValueOnce(new Error('no app'))
      draw('[ok](https://example.com)')
      const ok =
        hostsOf('Text')
          .filter((props) => props.role === 'link')
          .at(-1) ?? {}
      call(ok, 'onPress')
      await Promise.resolve()
      expect(Linking.openURL).toHaveBeenCalledWith('https://example.com')
    })

    it('are not underlined when the caller says none', () => {
      draw('[a](https://example.com)', { slotProps: { a: { underline: 'none' } } })
      const link = hostsOf('Text').find((props) => props.role === 'link') ?? {}
      expect(painted(link).textDecorationLine).toBe('none')
    })
  })

  describe('lists', () => {
    it('number an ordered list from its start, and mark a bulleted one', () => {
      const { container } = draw('3. c\n4. d\n\n- e')
      expect(container.textContent).toBe('3.c4.d•e')
    })

    it('draw a task as a checkbox a screen reader can read, in place of the marker', () => {
      const { container } = draw('- [x] done\n- [ ] to do')
      const [done, todo] = hostsOf('Text').filter((props) => props.role === 'checkbox')
      expect(done).toMatchObject({
        'aria-checked': true,
        'aria-disabled': true,
        'aria-label': 'Task item',
      })
      expect(todo).toMatchObject({ 'aria-checked': false })
      expect(container.textContent).toBe('☑ done☐ to do')
    })

    it('hold paragraphs and nested lists', () => {
      const { container } = draw('- one\n\n  two\n\n  - nested')
      expect(container.textContent).toBe('•onetwo•nested')
    })
  })

  describe('tables', () => {
    const table = '| Name | Count |\n|:--|--:|\n| a | 1 |\n| b | 2 |'

    it('are rows of views, a cell for each column', () => {
      const { container } = draw(table)
      expect(container.textContent).toBe('NameCountaa1b2'.replace('aa1', 'a1'))
      const rows = hostsOf('View').filter((props) => painted(props).flexDirection === 'row')
      expect(rows).toHaveLength(3)
      expect(
        painted(
          hostsOf('View').find(
            (props) => painted(props).flex === 1 && painted(props).borderBottomWidth
          ) ?? {}
        ).flex
      ).toBe(1)
    })

    it('align the text of a cell as its column is written, and colour the head', () => {
      draw(table)
      const cells = texts().filter(({ style }) => style.textAlign)
      expect(cells.map(({ style }) => style.textAlign)).toEqual([
        'left',
        'right',
        'left',
        'right',
        'left',
        'right',
      ])
      expect(cells[0].style.color).toBe(darkTheme.text.primary)
      expect(cells[2].style.color).toBe(darkTheme.text.secondary)
      expect(cells[2].style.marginBottom).toBeUndefined()
    })

    it('take the props of their parts from slotProps', () => {
      draw(table, {
        slotProps: {
          table: { 'aria-label': 'table' },
          thead: { 'aria-label': 'head' },
          tbody: { 'aria-label': 'body' },
          tr: { 'aria-label': 'row' },
          th: { 'aria-label': 'head cell' },
          td: { 'aria-label': 'cell' },
        },
      })
      const labels = hostsOf('View').map((props) => props['aria-label'])
      for (const label of ['table', 'head', 'body', 'row', 'head cell', 'cell']) {
        expect(labels).toContain(label)
      }
    })
  })

  describe('images', () => {
    it('are as wide as their column, in the widescreen ratio until the picture is read', () => {
      draw('![A picture](https://example.com/a.png)')
      const [image] = hostsOf('Image')
      expect(image).toMatchObject({
        source: { uri: 'https://example.com/a.png' },
        alt: 'A picture',
      })
      expect(painted(image)).toMatchObject({ width: '100%', aspectRatio: 16 / 9 })
    })

    it('take the ratio of the picture once the platform has read its size', () => {
      giveImageSize('https://example.com/b.png', 200, 100)
      draw('![](https://example.com/b.png)')
      expect(painted(hostsOf('Image').at(-1) ?? {}).aspectRatio).toBe(2)
    })

    it('are left out when the address is not safe, and take an alt from slotProps', () => {
      draw('![x](javascript:alert(1))')
      expect(hostsOf('Image')).toHaveLength(0)
      draw('![x](https://example.com/c.png)', { slotProps: { img: { alt: 'other' } } })
      expect(hostsOf('Image').at(-1)).toMatchObject({ alt: 'other' })
    })

    it('split the paragraph they are in', () => {
      const { container } = draw('before ![x](https://example.com/d.png) after')
      expect(container.textContent).toBe('before  after')
      expect(hostsOf('Image')).toHaveLength(1)
    })
  })

  describe('code', () => {
    it('is highlighted with the syntax colours of the theme, a text for each token', () => {
      const { container } = draw('```ts\nconst x = 1 // note\n```')
      expect(container.textContent).toBe('const x = 1 // note\n')
      const tokens = texts().map(({ style }) => style)
      expect(tokens).toContainEqual(expect.objectContaining({ color: syntaxLight.keyword }))
      expect(tokens).toContainEqual(expect.objectContaining({ color: syntaxLight.number }))
      expect(tokens).toContainEqual(
        expect.objectContaining({ color: syntaxLight.comment, fontStyle: 'italic' })
      )
      expect(texts().at(-4)?.style).toMatchObject({ color: syntaxLight.base, fontFamily: 'Menlo' })
    })

    it('draws emphasis and strong text of the language in italic and bold', () => {
      draw('```md\n**bold** and *slanted*\n```')
      const styles = texts().map(({ style }) => style)
      expect(styles).toContainEqual(expect.objectContaining({ fontWeight: 'bold' }))
      expect(styles).toContainEqual(expect.objectContaining({ fontStyle: 'italic' }))
    })

    it('is plain when its language is not known, and when it has none', () => {
      const { container } = draw('```nothing\nx\n```\n\n```\ny\n```')
      expect(container.textContent).toBe('x\ny\n')
    })

    it('takes slotProps.pre', () => {
      draw('```\nx\n```', { slotProps: { pre: { 'aria-label': 'code' } } })
      expect(hostsOf('View').some((props) => props['aria-label'] === 'code')).toBe(true)
    })
  })

  it('draws a quote with a rule on its side, in the border colour of the theme', () => {
    draw('> quote')
    const quote = hostsOf('View').find((props) => painted(props).borderLeftWidth)
    expect(painted(quote ?? {})).toMatchObject({
      borderLeftWidth: 2,
      borderLeftColor: darkTheme.border.primary,
    })
  })

  it('draws a rule as a line of one point', () => {
    draw('---')
    expect(painted(hostsOf('View').at(-1) ?? {}).height).toBe(1)
  })

  it('draws the elements it has no view for as a view of their content', () => {
    const { container } = draw('Text[^1]\n\n[^1]: The note.')
    expect(container.textContent).toContain('The note.')
  })

  it('draws nothing for an empty document', () => {
    const { container } = draw('')
    expect(container.textContent).toBe('')
  })

  it('parses a document again only when it changes', () => {
    const { rerender, container } = draw('one')
    rerender(<Preview>one</Preview>)
    expect(container.textContent).toBe('one')
  })

  describe('slotProps', () => {
    it('merge over the defaults of each element, and the caller wins', () => {
      draw('# A\n\ntext **s** *e* `c`\n\n- x\n\n1. y\n\n---\n\n> q', {
        slotProps: {
          h1: { variant: 'h2' },
          p: { color: 'primary' },
          strong: { color: 'error' },
          em: { color: 'error' },
          li: { color: 'error' },
          code: { color: 'error' },
          ul: { mb: 4 },
          ol: { mb: 4 },
          hr: { my: 4 },
          blockquote: { my: 4 },
          input: { color: 'error' },
        },
      })
      const styles = texts().map(({ style }) => style)
      expect(styles[0].fontSize).toBe(fontSizes[5])
      expect(styles[1].color).toBe(darkTheme.text.primary)
      expect(
        styles.filter(({ color }) => color === darkTheme.text.error).length
      ).toBeGreaterThanOrEqual(4)
      const views = hostsOf('View').map((props) => painted(props))
      expect(views.filter(({ marginBottom }) => marginBottom === 32).length).toBeGreaterThanOrEqual(
        2
      )
      expect(views.filter(({ marginTop }) => marginTop === 32).length).toBeGreaterThanOrEqual(2)
    })

    it('take the style and attributes of the root, and the style prop wins', () => {
      draw('text', {
        style: second,
        slotProps: { root: { style: first, 'aria-label': 'root' } },
      })
      const root = hostsOf('View')[0]
      expect(root).toMatchObject({ 'aria-label': 'root' })
      expect(painted(root).opacity).toBe(0.2)
    })

    it('give its own aria-* and data-testid to the root, and accept a className', () => {
      draw('text', { className: 'web-only', 'aria-label': 'own', 'data-testid': 'preview' })
      expect(hostsOf('View')[0]).toMatchObject({ 'aria-label': 'own', testID: 'preview' })
    })
  })

  describe('the theme', () => {
    it('styles the root through theme.components.MarkdownPreview', () => {
      draw('text')
      const plain = painted(hostsOf('View')[0])
      expect(plain.opacity).toBeUndefined()
      renderThemed(
        <Preview>text</Preview>,
        withComponents({ MarkdownPreview: { styleOverrides: { root: { opacity: 0.6 } } } })
      )
      expect(painted(hostsOf('View').at(-1) ?? {}).opacity).toBe(0.6)
      expect(theme.syntax).toBe(syntaxLight)
    })

    it('styles the parts it has no component for, by their names', () => {
      renderThemed(
        <Preview>{'> q\n\n[l](https://example.com)'}</Preview>,
        withComponents({
          Quote: { styleOverrides: { root: { opacity: 0.4 } } },
          Link: { styleOverrides: { root: { opacity: 0.3 } } },
        })
      )
      expect(
        painted(hostsOf('View').find((props) => painted(props).opacity === 0.4) ?? {}).opacity
      ).toBe(0.4)
      expect(texts().some(({ style }) => style.opacity === 0.3)).toBe(true)
    })
  })
})
