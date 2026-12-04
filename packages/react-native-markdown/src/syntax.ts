import type { ThemeSyntax } from '../../react-markdown/src/CodeBlock/CodeBlock.data'

// What `CodeBlock` of `@gild-ui/react-markdown` says in CSS about the classes highlight.js puts on a
// token (`syntaxStyles`), as data: a phone has no selectors, so each token is a text of its own and this
// says which colour it takes. A rule is a list of selectors, each the classes a token must all have; of
// the rules a token matches, the most specific selector wins, and of equals, the later rule.

/** The look of a token: a colour of the theme's `syntax`, and an emphasis. */
export interface Token {
  color?: Exclude<keyof ThemeSyntax, 'font'>
  italic?: boolean
  bold?: boolean
}

interface Rule extends Token {
  selectors: string[][]
}

const RULES: Rule[] = [
  {
    selectors: [['hljs-comment'], ['hljs-quote'], ['hljs-doctag'], ['hljs-meta', 'prompt_']],
    color: 'comment',
    italic: true,
  },
  {
    selectors: [
      ['hljs-keyword'],
      ['hljs-built_in'],
      ['hljs-literal'],
      ['hljs-selector-tag'],
      ['hljs-selector-pseudo'],
      ['hljs-selector-attr'],
    ],
    color: 'keyword',
  },
  { selectors: [['hljs-type'], ['hljs-title', 'class_']], color: 'type' },
  {
    selectors: [['hljs-string'], ['hljs-regexp'], ['hljs-char'], ['hljs-addition']],
    color: 'string',
  },
  {
    selectors: [['hljs-number'], ['hljs-symbol'], ['hljs-bullet'], ['hljs-link']],
    color: 'number',
  },
  { selectors: [['hljs-variable', 'constant_'], ['hljs-property']], color: 'constant' },
  {
    selectors: [
      ['hljs-title'],
      ['hljs-section'],
      ['hljs-attr'],
      ['hljs-attribute'],
      ['hljs-selector-id'],
    ],
    color: 'title',
  },
  {
    selectors: [
      ['hljs-tag'],
      ['hljs-name'],
      ['hljs-meta'],
      ['hljs-variable'],
      ['hljs-selector-class'],
      ['hljs-deletion'],
    ],
    color: 'tag',
  },
  { selectors: [['hljs-emphasis']], italic: true },
  { selectors: [['hljs-strong']], bold: true },
]

/** The look of a token with these class names; a colour and emphasis are decided apart, as in CSS. */
export function tokenOf(classes: readonly string[]): Token {
  const matched = RULES.flatMap((rule, order) =>
    rule.selectors
      .filter((selector) => selector.every((name) => classes.includes(name)))
      .map((selector) => ({ rule, order, specificity: selector.length }))
  ).sort((a, b) => a.specificity - b.specificity || a.order - b.order)
  const token: Token = {}
  for (const { rule } of matched) {
    if (rule.color) token.color = rule.color
    if (rule.italic) token.italic = true
    if (rule.bold) token.bold = true
  }
  return token
}
