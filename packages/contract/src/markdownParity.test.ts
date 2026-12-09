// @vitest-environment jsdom
// The markup of `Preview` of `@gild-ui/vue-markdown` is the markup of `@gild-ui/react-markdown` for the same
// document. Both are rendered on a server, `@gild-ui/react-markdown` with `react-dom/server` and `@gild-ui/vue-markdown` with
// `vue/server-renderer`, and the two documents are compared as trees.
//
// What is compared, and what is not:
//   - every element, attribute, text and the order of them, and every class that is not made by the
//     engine (`hljs-keyword`, `language-ts`, `code-copy`, `cb-checked`);
//   - the classes the engine makes (`gild-...`: a class name is made from its CSS, so equal classes
//     are equal styles) on the elements that `Typography` and `View` draw. The elements `styled(View)`
//     draws (the root, the quote, the table's container, the code block) carry the classes of the View
//     and of the style on it in Vue, and one class of both in React; and the parts `@gild-ui/vue` has no
//     component for yet (link, checkbox, table, image) are drawn with their own CSS;
//   - not the `fill` attribute of the copy icon: the asset of `@gild-ui/react` writes a hex value,
//     which the CSS of the icon overrides (`fill: currentColor`) and which no code of `@gild-ui/vue-markdown` may hold;
//   - not the `<link rel="preload">` React hoists for an image.
import { createElement } from 'react'
import { renderToString as renderReact } from 'react-dom/server'
import { createSSRApp, h } from 'vue'
import { renderToString as renderVue } from 'vue/server-renderer'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { configure as configureReact } from '@gild-ui/react/engine'
import { ThemeProvider as ReactThemeProvider } from '@gild-ui/react/ThemeProvider'
import { Preview as ReactPreview } from '@gild-ui/react-markdown/Preview'
import { syntaxLight } from '@gild-ui/react-markdown/CodeBlock'
import { configure as configureVue } from '@gild-ui/vue/engine'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { Preview } from '@gild-ui/vue-markdown/Preview'

const theme = createTheme(darkTheme, { syntax: syntaxLight })
configureReact({ serverTheme: theme })
configureVue({ serverTheme: theme })

// The elements whose engine classes are compared.
const COMPARED = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'em',
  'strong',
  'li',
  'ul',
  'ol',
  'hr',
  'a',
])
const GENERATED = 'gild-'

// A document as a string that does not depend on how it was written: comments and preloads dropped,
// adjacent texts joined, attributes and classes sorted.
const normalized = (html: string): string => {
  const root = document.createElement('div')
  root.innerHTML = html
  root.querySelectorAll('link[rel="preload"]').forEach((link) => link.remove())
  const comments = document.createNodeIterator(root, NodeFilter.SHOW_COMMENT)
  for (let comment = comments.nextNode(); comment; comment = comments.nextNode())
    comment.parentNode?.removeChild(comment)
  const write = (node: Node): string => {
    if (node instanceof Text) return JSON.stringify(node.data)
    if (!(node instanceof Element)) return ''
    const generated = COMPARED.has(node.localName) && !node.closest('code, pre')
    const attributes = Array.from(node.attributes)
      .filter(({ name }) => !(name === 'fill' && node.localName === 'svg'))
      .map(({ name, value }) =>
        name === 'class'
          ? `class="${value
              .split(/\s+/)
              .filter((token) => generated || !token.startsWith(GENERATED))
              .sort()
              .join(' ')}"`
          : `${name}="${value}"`
      )
      .sort()
      .join(' ')
    const children = Array.from(node.childNodes).map(write).join('')
    return `<${node.localName} ${attributes}>${children}</${node.localName}>`
  }
  root.normalize()
  return Array.from(root.childNodes).map(write).join('')
}

const web = (source: string) =>
  normalized(
    renderReact(
      createElement(ReactThemeProvider, { theme }, createElement(ReactPreview, null, source))
    )
  )

const vue = async (source: string) =>
  normalized(
    await renderVue(
      createSSRApp({
        render: () => h(ThemeProvider, { theme }, () => h(Preview, null, () => source)),
      })
    )
  )

const documents: ReadonlyArray<readonly [name: string, source: string]> = [
  ['headings', '# One\n\n## Two\n\n### Three\n\n#### Four\n\n##### Five\n\n###### Six'],
  [
    'paragraphs with emphasis, strong text and inline code',
    'A *light* and **heavy** `code` text.\n\nAnother paragraph.',
  ],
  ['lists', '- one\n- two\n  - nested\n\n1. first\n2. second'],
  ['task lists', '- [x] done\n- [ ] to do'],
  ['links', 'A [link](https://example.com/a?b=c#d) and <https://example.com>.'],
  ['quotes', '> A quote\n>\n> with two paragraphs'],
  ['tables', '| Name | Count | Note |\n|:--|--:|:-:|\n| a | 1 | x |\n| b | 2 | y |'],
  ['images', '![A picture](https://example.com/a.png)'],
  ['rules', 'above\n\n---\n\nbelow'],
  ['a code block with a language', '```ts\nconst answer: number = 42 // the answer\n```'],
  ['a code block with no language', '```\nplain text\n```'],
  ['markup as text', 'a <b>b</b> c'],
  ['struck text and a break', 'a ~~b~~ c  \nd'],
]

describe('Preview', () => {
  it.each(documents)('renders %s as @gild-ui/react-markdown does', async (_name, source) => {
    expect(await vue(source)).toBe(web(source))
  })

  it('renders a document of all of them as @gild-ui/react-markdown does', async () => {
    const source = documents.map(([, text]) => text).join('\n\n')
    expect(await vue(source)).toBe(web(source))
  })
})
