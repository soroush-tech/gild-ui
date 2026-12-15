import { describe, it, expect } from 'vitest'
import type { Element } from 'hast'
import { parseMarkdown } from './parseMarkdown'
import {
  alignOf,
  childrenOf,
  classesOf,
  contentOf,
  elementsOf,
  isElement,
  isTask,
  languageOf,
  safeUrl,
  textOf,
} from './elements'

const first = (source: string, tagName: string): Element => {
  const found = (nodes: Element['children']): Element | undefined => {
    for (const node of nodes) {
      if (!isElement(node)) continue
      if (node.tagName === tagName) return node
      const inner = found(node.children)
      if (inner) return inner
    }
    return undefined
  }
  const element = found(parseMarkdown(source).children)
  if (!element) throw new Error(`No ${tagName} in the document.`)
  return element
}

describe('parseMarkdown', () => {
  it('reads GitHub-flavoured markdown into a tree of elements', () => {
    const tree = parseMarkdown('# Title\n\n- [x] done\n\n| a |\n|---|\n| 1 |\n')
    const tags = elementsOf({
      type: 'element',
      tagName: 'div',
      properties: {},
      children: tree.children,
    })
    expect(tags.map((tag) => tag.tagName)).toEqual(['h1', 'ul', 'table'])
  })

  it('gives each heading an id from its text', () => {
    expect(first('## Hello World', 'h2').properties.id).toBe('hello-world')
  })

  it('highlights a fenced block and leaves an unknown language plain', () => {
    const known = first('```ts\nconst x = 1\n```', 'code')
    expect(languageOf(known)).toBe('ts')
    expect(JSON.stringify(known)).toContain('hljs-keyword')
    const unknown = first('```nothing\nx\n```', 'code')
    expect(languageOf(unknown)).toBe('nothing')
    expect(textOf(unknown)).toBe('x\n')
  })

  it('shows markup in the source as text', () => {
    const paragraph = first('<b>bold</b> text', 'p')
    expect(textOf(paragraph)).toBe('<b>bold</b> text')
  })
})

describe('reading a node', () => {
  it('lists the class names, with none for an element that has none', () => {
    expect(classesOf(first('- [ ] a', 'li'))).toEqual(['task-list-item'])
    expect(classesOf(first('a', 'p'))).toEqual([])
  })

  it('knows a task from a list item, and a code fence from a chip', () => {
    expect(isTask(first('- [ ] a', 'li'))).toBe(true)
    expect(isTask(first('- a', 'li'))).toBe(false)
    expect(languageOf(first('`a`', 'code'))).toBeUndefined()
  })

  it('reads the text of an element with its markup left out, and skips comments', () => {
    expect(textOf(first('a *b* **c**', 'p'))).toBe('a b c')
    expect(textOf({ type: 'comment', value: 'x' })).toBe('')
  })

  it('gives what a document holds, with no doctype', () => {
    expect(
      contentOf({ type: 'root', children: [{ type: 'doctype' }, { type: 'text', value: 'a' }] })
    ).toEqual([{ type: 'text', value: 'a' }])
  })

  it('filters the elements of an element by tag', () => {
    const list = first('- a\n- b', 'ul')
    expect(elementsOf(list, 'li')).toHaveLength(2)
    expect(elementsOf(list, 'p')).toHaveLength(0)
  })

  it('gives a part of a table its parts, and any other element all it holds', () => {
    const table = first('| a |\n|---|\n| 1 |', 'table')
    expect(table.children.length).toBeGreaterThan(childrenOf(table).length)
    expect(childrenOf(table).every(isElement)).toBe(true)
    const paragraph = first('a *b*', 'p')
    expect(childrenOf(paragraph)).toBe(paragraph.children)
  })

  it('reads the alignment of a cell', () => {
    const table = first('| a | b | c | d |\n|:-|:-:|-:|-|\n| 1 | 2 | 3 | 4 |', 'tr')
    expect(elementsOf(table).map(alignOf)).toEqual(['left', 'center', 'right', undefined])
  })
})

describe('safeUrl', () => {
  it.each([
    'https://a.b',
    'mailto:a@b.c',
    'HTTP://a.b',
    '/path',
    'path/to:x',
    '?q=a:b',
    '#a:b',
    'a.html',
  ])('keeps %s', (url) => expect(safeUrl(url)).toBe(url))

  it.each(['javascript:alert(1)', 'data:text/html,x', 'vbscript:x', undefined, 3])(
    'drops %s',
    (url) => expect(safeUrl(url)).toBeUndefined()
  )
})
