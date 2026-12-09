import type { Element, Root } from 'hast'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'

// The markdown string to the tree every renderer walks, with no framework in it: the pipeline of
// `Preview` (GitHub-flavoured markdown; every heading takes an id from its text, the way GitHub names
// its anchors; fenced code is highlighted, a language that is not known is left plain).
// `@gild-ui/react-markdown` renders its tree through `react-markdown`; `@gild-ui/vue-markdown` and
// `@gild-ui/react-native-markdown` walk this one themselves, so the three read the same document.
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeSlug)
  .use(rehypeHighlight)

// Markup in the source is shown as the text it is, as `react-markdown` shows it.
function rawToText(parent: Root | Element) {
  for (const [index, child] of parent.children.entries()) {
    if (child.type === 'raw') parent.children[index] = { type: 'text', value: child.value }
    else if (child.type === 'element') rawToText(child)
  }
}

/** The tree of a markdown string. */
export function parseMarkdown(source: string): Root {
  const tree = processor.runSync(processor.parse(source), source)
  rawToText(tree)
  return tree
}
