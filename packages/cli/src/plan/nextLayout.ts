// Edits the root layout of a Next.js app (`app/layout.tsx`): the theme script in its head, the style
// registry and the providers around what its body holds, and `suppressHydrationWarning` on `<html>`;
// the root route of React Router (`app/root.tsx`), which renders the document too, the same way with
// no registry. Pure text work with no parser, as rootEdit.ts: a layout that is not the standard shape - one `<html>`,
// one `<body>` that holds something, at most one `<head>` - is left as it is, and its lines are
// printed for the developer to add instead.
import { APP_PACKAGE, NEXT_PACKAGE } from '../designSystemPackage'
import type { Scheme } from '../templates/templates'
import { indentationAt, insertImport, skipStringOrComment } from './rootEdit'

export interface LayoutOptions {
  /** The specifier of the providers module, from the layout. */
  providers: string
  /** The theme the page starts in, until the visitor chooses one. */
  scheme: Scheme
  /**
   * Whether the body is wrapped in the style registry of `@gild-ui/next` too: `false` for the root of
   * React Router, where React puts the styles in the head as it renders the whole document.
   */
  withRegistry?: boolean
}

interface OpeningTag {
  start: number
  /** The index of its `>`. */
  end: number
  isSelfClosing: boolean
}

export const REGISTRY_IMPORT = `import { StyleRegistry } from '${NEXT_PACKAGE}'`
export const SCRIPT_IMPORT = `import { ThemeScript } from '${APP_PACKAGE}/ThemeScript'`

/** The element that puts the stored theme on `<html>` before the first paint, in the file's quotes. */
export const createThemeScript = (scheme: Scheme, quote = "'") =>
  `<ThemeScript names={[${quote}light${quote}, ${quote}dark${quote}]} defaultTheme="${scheme}" />`

/** The index of the `>` that ends the opening tag starting at `from`, or `-1` when none does. */
function findTagEnd(source: string, from: number): number {
  let depth = 0
  let cursor = from
  while (cursor < source.length) {
    const skipped = skipStringOrComment(source, cursor)
    if (skipped !== cursor) {
      cursor = skipped
      continue
    }
    const char = source[cursor]
    if (char === '{') depth += 1
    else if (char === '}') depth -= 1
    else if (char === '>' && depth === 0) return cursor
    cursor += 1
  }
  return -1
}

/** Every opening tag of the element `name`, or `null` when one never closes. */
function findOpeningTags(source: string, name: string): OpeningTag[] | null {
  const tags: OpeningTag[] = []
  for (const match of source.matchAll(new RegExp(String.raw`<${name}(?=[\s/>])`, 'g'))) {
    const end = findTagEnd(source, match.index + match[0].length)
    if (end === -1) return null
    tags.push({ start: match.index, end, isSelfClosing: source[end - 1] === '/' })
  }
  return tags
}

const isImported = (source: string, specifier: string) =>
  source.includes(`'${specifier}'`) || source.includes(`"${specifier}"`)

/** The quote of the file's last import, single when it has none. */
const readQuote = (source: string) =>
  [...source.matchAll(/^import\b[^'"]*(['"])/gm)].at(-1)?.[1] ?? "'"

/** One step of indentation deeper than `indentation`: a tab in a file indented with tabs. */
const stepOf = (indentation: string) => (indentation.includes('\t') ? '\t' : '  ')

/**
 * The body's content inside `tags`, the outermost first: each on a line of its own, one step deeper
 * than the one around it, and the content as it was, moved as deep as the innermost.
 */
function wrapContent(content: string, tags: string[], indentation: string): string {
  const step = stepOf(indentation)
  const depth = (level: number) => indentation + step.repeat(level)
  const trimmed = content.trim()
  const innermost = tags.length
  let inner: string
  if (trimmed.includes('\n')) {
    const lines = content
      .replace(/^[^\S\n]*\n/, '')
      .trimEnd()
      .split('\n')
    if (!/^\s/.test(lines[0])) lines[0] = depth(1) + lines[0]
    const moved = lines.map((line) => (line.trim() ? step.repeat(innermost) + line : line))
    inner = `${depth(innermost)}<${tags.at(-1)}>\n${moved.join('\n')}\n${depth(innermost)}</${tags.at(-1)}>`
  } else {
    inner = `${depth(innermost)}<${tags.at(-1)}>${trimmed}</${tags.at(-1)}>`
  }
  for (let level = innermost - 1; level >= 1; level -= 1) {
    const tag = tags[level - 1]
    inner = `${depth(level)}<${tag}>\n${inner}\n${depth(level)}</${tag}>`
  }
  return `\n${inner}\n${indentation}`
}

/** The opening tag of `<html>` with `suppressHydrationWarning` last, on a line of its own when its attributes are. */
function addHtmlAttribute(source: string, html: OpeningTag): string {
  const tag = source.slice(html.start, html.end)
  const trimmed = tag.trimEnd()
  const at = html.start + trimmed.length
  const isMultiLine = tag.slice(trimmed.length).includes('\n')
  const attribute = isMultiLine
    ? `\n${indentationAt(source, at)}suppressHydrationWarning`
    : ' suppressHydrationWarning'
  return source.slice(0, at) + attribute + source.slice(at)
}

/** The standard shape of a root layout, its body's content included. */
interface LayoutShape {
  html: OpeningTag
  body: OpeningTag
  head: OpeningTag | undefined
  /** The index of `</body>`. */
  close: number
  content: string
}

/**
 * The layout's `<html>`, `<body>` and `<head>`, or `undefined` when it is not the standard shape: one
 * `<html>`, one `<body>` that holds something and closes once, at most one `<head>` before it.
 */
function readShape(source: string): LayoutShape | undefined {
  const htmlTags = findOpeningTags(source, 'html')
  const bodyTags = findOpeningTags(source, 'body')
  const headTags = findOpeningTags(source, 'head')
  if (!htmlTags || !bodyTags || !headTags) return undefined
  if (htmlTags.length !== 1 || bodyTags.length !== 1 || headTags.length > 1) return undefined
  const [html] = htmlTags
  const [body] = bodyTags
  const [head] = headTags
  const close = source.indexOf('</body>')
  if (html.isSelfClosing || body.isSelfClosing || head?.isSelfClosing) return undefined
  if (head && head.start > body.start) return undefined
  if (close < body.end || source.includes('</body>', close + 1)) return undefined
  const content = source.slice(body.end + 1, close)
  if (content.trim() === '') return undefined
  return { html, body, head, close, content }
}

/** `edited` with `script` in the head of `source`, or in a new `<head>` before `<body>` when it has none. */
function addThemeScript(
  edited: string,
  source: string,
  { head, body }: LayoutShape,
  script: string
): string {
  if (head) {
    const at = head.end + 1
    const indentation = indentationAt(source, head.start)
    return `${edited.slice(0, at)}\n${indentation}${stepOf(indentation)}${script}${edited.slice(at)}`
  }
  // Before <body>: on lines of their own when <body> starts its line, else inline.
  const indentation = source.slice(source.lastIndexOf('\n', body.start - 1) + 1, body.start)
  const block =
    indentation.trim() === ''
      ? `<head>\n${indentation}${stepOf(indentation)}${script}\n${indentation}</head>\n${indentation}`
      : `<head>${script}</head>`
  return edited.slice(0, body.start) + block + edited.slice(body.start)
}

/**
 * The root layout set up for Gild UI, or `undefined` when it is not the standard shape. What it has
 * already is kept: the registry, the providers, the theme script and the attribute are each added
 * only when missing.
 */
export function editNextLayout(
  source: string,
  { providers, scheme, withRegistry = true }: LayoutOptions
): string | undefined {
  const shape = readShape(source)
  if (!shape) return undefined
  const { html, body, close, content } = shape

  const hasRegistry =
    !withRegistry || isImported(source, NEXT_PACKAGE) || source.includes('<StyleRegistry')
  const hasProviders = isImported(source, providers)
  const hasScript = source.includes('<ThemeScript')
  let edited = source

  // From the end of the file back, so each edit leaves the places of the ones before it.
  const tags = [hasRegistry ? '' : 'StyleRegistry', hasProviders ? '' : 'Providers'].filter(Boolean)
  if (tags.length > 0) {
    const wrapped = wrapContent(content, tags, indentationAt(source, body.start))
    edited = edited.slice(0, body.end + 1) + wrapped + edited.slice(close)
  }
  if (!hasScript) {
    edited = addThemeScript(edited, source, shape, createThemeScript(scheme, readQuote(source)))
  }
  if (!/\bsuppressHydrationWarning\b/.test(source.slice(html.start, html.end))) {
    edited = addHtmlAttribute(edited, html)
  }
  if (!hasRegistry) edited = insertImport(edited, REGISTRY_IMPORT)
  if (!hasScript && !source.includes(`${APP_PACKAGE}/ThemeScript`)) {
    edited = insertImport(edited, SCRIPT_IMPORT)
  }
  if (!hasProviders) edited = insertImport(edited, `import { Providers } from '${providers}'`)
  return edited
}
