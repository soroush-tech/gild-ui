import type { Element, ElementContent, Root, RootContent } from 'hast'

// What the three renderers of a markdown tree agree on: the props each element takes from the design
// system's primitives, and how to read a node. The renderers differ in the primitives they draw them
// with (`Typography` and `View` of each platform, whose props are the same); the table is one.

/** The props of the `Typography` of each element that is text. */
export const TEXT = {
  h1: { mt: 2, variant: 'h1', color: 'primary', gutterBottom: true },
  h2: { mt: 2, variant: 'h2', color: 'primary', gutterBottom: true },
  h3: { mt: 2, variant: 'h3', color: 'primary', gutterBottom: true },
  h4: { mt: 2, variant: 'h4', gutterBottom: true },
  h5: { mt: 2, variant: 'h5', gutterBottom: true },
  h6: { mt: 2, variant: 'h6', gutterBottom: true },
  p: { variant: 'body1', color: 'secondary', mb: 2, lineHeight: 'relaxed' },
  strong: { variant: 'inherit', fontWeight: 'extraBold' },
  em: { variant: 'inherit', fontStyle: 'italic' },
  li: { color: 'secondary', lineHeight: 'base', variant: 'body1', gutterBottom: true },
} as const

/** The props of the `View` of each element that is a box. */
export const BOX = {
  ul: { pl: 3, mb: 2 },
  ol: { pl: 3, mb: 2 },
  blockquote: { pl: 3, py: 1, my: 2 },
  hr: { my: 2, height: '1px', bg: 'grid', width: '100%', border: 'none' },
  table: { my: 2 },
  tableBody: { bg: 'terminal', borderRadius: 'md' },
  thead: { bg: 'grid', color: 'primary' },
} as const

/** The props of the `Typography` of a code element: a block takes none of a chip's. */
export const CODE = {
  block: { color: 'initial', variant: 'inherit', fontFamily: 'mono', bg: 'transparent', px: 0 },
  inline: { color: 'initial', variant: 'inherit', fontFamily: 'mono', bg: 'paper', px: 1 },
} as const

export type CellAlign = 'left' | 'center' | 'right'

export const isElement = (node: RootContent): node is Element => node.type === 'element'

/** The class names of an element. */
export const classesOf = (node: Element): string[] =>
  Array.isArray(node.properties.className) ? node.properties.className.map(String) : []

/** The text of a node, markup left out. */
export const textOf = (node: RootContent): string => {
  if (node.type === 'text') return node.value
  return isElement(node) ? node.children.map(textOf).join('') : ''
}

/** What a document holds: its elements and texts. */
export const contentOf = (root: Root): ElementContent[] =>
  root.children.flatMap((child) => (child.type === 'doctype' ? [] : [child]))

/** The elements among the children of an element. */
export const elementsOf = (node: Element, tagName?: string): Element[] =>
  node.children
    .filter(isElement)
    .filter((child) => tagName === undefined || child.tagName === tagName)

// The parts of a table hold parts and nothing else: the whitespace between them is not content.
const TABLE_PARTS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr'])

/** What an element holds, as a renderer draws it: a part of a table holds its parts only. */
export const childrenOf = (node: Element): ElementContent[] =>
  TABLE_PARTS.has(node.tagName) ? elementsOf(node) : node.children

/** The language a code element was fenced with (` ```ts ` is `ts`), if it was. */
export const languageOf = (node: Element): string | undefined =>
  classesOf(node)
    .find((name) => name.startsWith('language-'))
    ?.slice('language-'.length)

/** Whether a list item is a task of a task list (`- [ ] todo`). */
export const isTask = (node: Element): boolean => classesOf(node).includes('task-list-item')

/** The alignment of a table cell, as its column was written (`:--`, `:-:`, `--:`). */
export function alignOf(cell: Element): CellAlign | undefined {
  const { align } = cell.properties
  return align === 'left' || align === 'center' || align === 'right' ? align : undefined
}

// The protocols a link or an image may use; any other is dropped, as `react-markdown` drops it.
const SAFE_PROTOCOL = /^(?:https?|ircs?|mailto|xmpp)$/i

/** A URL of the document, or `undefined` for one that is not safe (`javascript:`...). A relative one is safe. */
export function safeUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const colon = value.indexOf(':')
  const before = (mark: string) => {
    const at = value.indexOf(mark)
    return at !== -1 && colon > at
  }
  return colon === -1 ||
    before('/') ||
    before('?') ||
    before('#') ||
    SAFE_PROTOCOL.test(value.slice(0, colon))
    ? value
    : undefined
}
