// The global styles of an app, in the shape apps of 2.x wrote them: a function of the theme that
// returns a `css` template of plain rules, given to `Global`. `Global` gives a function the theme of
// a style function now, `StyleTheme`, and `css` builds one static style, so the template becomes the
// style object it describes, typed with that theme. A template with anything but plain rules stays
// as it is, and is reported (`detect.ts`, STY-002).
import type { ArrowFunctionExpression, File, Node, TemplateLiteral } from '@babel/types'
import { REACT } from './data'
import type { ImportEditor } from './imports'
import { findReferences, type Names } from './names'
import type { Handled } from './server'
import type { Edit } from './source'

type Range = [number, number]

/** The CSS of one rule: its selector, and each property with its value as code. */
interface Rule {
  selector: string
  declarations: [string, string][]
}

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/
/** Where an interpolation was in the template's text, between two characters no CSS holds. */
const HOLE = /\uE000(\d+)\uE000/

/** `font-family` -> `fontFamily`, `-webkit-x` -> `WebkitX`, `-ms-x` -> `msX`; a custom property stays. */
const propertyKey = (property: string) =>
  property.startsWith('--')
    ? property
    : property
        .replace(/^-ms-/, 'ms-')
        .replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

/** Whether a node reads a member of the parameter, as written: `theme.fonts.body`. */
function isThemeRead(node: Node, param: string): boolean {
  let head = node
  while (head.type === 'MemberExpression' && !head.computed) head = head.object
  return head !== node && head.type === 'Identifier' && head.name === param
}

export class GlobalStylesWriter {
  /** The quote of the file's strings. */
  private readonly quote: string

  constructor(private readonly text: string) {
    // The file imports `css` and `Global`: the quote of its first import, the first quote after the
    // keyword at the start of a line.
    const start = /^[ \t]*import\b/m.exec(text)!.index
    this.quote = /['"]/.exec(text.slice(start))![0]
  }

  /** A string in the file's quotes. The template has no escape in it: a quote is the one to add. */
  private string(value: string): string {
    const { quote } = this
    const escaped = value.replaceAll(quote, '\\' + quote)
    return quote + escaped + quote
  }

  /** The rules of a template of plain CSS, or `undefined` for anything else. */
  readRules(template: TemplateLiteral, param: string): Rule[] | undefined {
    const values = template.expressions.map((expression) =>
      isThemeRead(expression, param)
        ? this.text.slice(expression.start!, expression.end!)
        : undefined
    )
    if (values.includes(undefined)) return undefined
    if (template.quasis.some((quasi) => quasi.value.raw !== quasi.value.cooked)) return undefined
    const css = template.quasis
      .map((quasi, index) => (index === 0 ? '' : `\uE000${index - 1}\uE000`) + quasi.value.raw)
      .join('')
    const rules: Rule[] = []
    // The selector starts with what is not a space, so the spaces before it are matched one way.
    const rule = /^\s*([^{}@;&/!\uE000\s][^{}@;&/!\uE000]*)\{([^{}@/!]*)\}/
    let rest = css
    while (rest.trim() !== '') {
      const match = rule.exec(rest)
      if (!match) return undefined
      const declarations = this.readDeclarations(match[2], values as string[])
      if (!declarations) return undefined
      rules.push({ selector: match[1].trim().replace(/\s+/g, ' '), declarations })
      rest = rest.slice(match[0].length)
    }
    const selectors = rules.map(({ selector }) => selector)
    return rules.length > 0 && new Set(selectors).size === selectors.length ? rules : undefined
  }

  private readDeclarations(body: string, values: string[]): [string, string][] | undefined {
    const declarations: [string, string][] = []
    for (const item of body.split(';')) {
      // Trimmed first, so the value runs to the end with no spaces to give back.
      const declaration = item.trim()
      if (declaration === '') continue
      const match = /^(--[\w-]+|-?[a-z][a-z-]*)\s*:\s*(\S[^]*)$/.exec(declaration)
      if (!match) return undefined
      declarations.push([propertyKey(match[1]), this.value(match[2], values)])
    }
    const keys = declarations.map(([key]) => key)
    return declarations.length > 0 && new Set(keys).size === keys.length ? declarations : undefined
  }

  /** A value as code: the theme read alone, a string, or a template of both. */
  private value(css: string, values: string[]): string {
    const whole = new RegExp(`^${HOLE.source}$`).exec(css)
    if (whole) return values[Number(whole[1])]
    if (!HOLE.test(css)) return this.string(css)
    // The template has no escape in it, so its text holds no backtick and no `${` to escape.
    const parts = css
      .split(HOLE)
      .map((part, index) => (index % 2 === 1 ? `\${${values[Number(part)]}}` : part))
    return `\`${parts.join('')}\``
  }

  /** The style object of the rules, indented as the statement it is in. */
  writeObject(rules: Rule[], indent: string): string {
    const entries = rules.map(({ selector, declarations }) => {
      const key = IDENTIFIER.test(selector) ? selector : this.string(selector)
      const body = declarations
        .map(
          ([property, value]) =>
            `${IDENTIFIER.test(property) ? property : this.string(property)}: ${value}`
        )
        .join(', ')
      return `${indent}  ${key}: { ${body} },`
    })
    return `({\n${entries.join('\n')}\n${indent}})`
  }
}

/**
 * `const globalLocalStyles = (theme: Theme) => css`...`` given to `<Global styles={...} />` and
 * nowhere else: the function returns the style object, its parameter typed `StyleTheme`.
 */
export function planGlobalStyles(
  text: string,
  ast: File,
  imports: ImportEditor,
  names: Names,
  isTypeScript: boolean
): Handled {
  const local = (imported: string) =>
    [...imports.locals].find(([, name]) => name.imported === imported && !name.isType)?.[0]
  const css = local('css')
  const global = local('Global')
  const handled: Handled = { edits: [], handled: new Set() }
  if (!css || !global) return handled
  const writer = new GlobalStylesWriter(text)
  const removed: Range[] = []
  let themeType: string | undefined
  for (const statement of ast.program.body) {
    const found = findGlobalStyles(ast, statement, css, global)
    if (!found) continue
    const { init, param, body } = found
    const rules = writer.readRules(body.quasi, param.name)
    if (!rules) continue
    themeType ??= names.claim('StyleTheme')
    const lineStart = text.lastIndexOf('\n', statement.start! - 1) + 1
    const indent = /^[ \t]*/.exec(text.slice(lineStart))![0]
    handled.edits.push({
      start: body.start!,
      end: body.end!,
      text: writer.writeObject(rules, indent),
    })
    if (isTypeScript) handled.edits.push(typeEdit(text, init, param, themeType))
    handled.handled.add(body)
    removed.push([body.start!, body.end!])
    if (param.typeAnnotation) removed.push([param.typeAnnotation.start!, param.typeAnnotation.end!])
  }
  if (!themeType) return handled
  if (isTypeScript) {
    imports.addImport(
      REACT,
      themeType === 'StyleTheme' ? themeType : `StyleTheme as ${themeType}`,
      true
    )
  }
  dropReplaced(ast, imports, removed)
  return handled
}

/** Drops each import read only in the `removed` ranges: `css`, and the type the parameter had. */
function dropReplaced(ast: File, imports: ImportEditor, removed: readonly Range[]): void {
  const isReplaced = ({ node }: { node: Node }) =>
    removed.some(([start, end]) => node.start! >= start && node.end! <= end)
  for (const [name] of imports.locals) {
    const reads = findReferences(ast, name)
    if (reads.some(isReplaced) && reads.every(isReplaced)) imports.dropLocal(name)
  }
}

/**
 * The parts of `const name = (param) => css`...`` when `statement` is one, and `name` is given to
 * `Global` and nowhere else; `undefined` for any other statement.
 */
function findGlobalStyles(
  ast: File,
  statement: Node,
  css: string,
  global: string
):
  | {
      init: ArrowFunctionExpression
      param: Extract<Node, { type: 'Identifier' }>
      body: Extract<Node, { type: 'TaggedTemplateExpression' }>
    }
  | undefined {
  if (statement.type !== 'VariableDeclaration' || statement.declarations.length !== 1) return
  const [{ id, init }] = statement.declarations
  if (id.type !== 'Identifier' || init?.type !== 'ArrowFunctionExpression') return
  const { params, body } = init
  const [param] = params
  if (params.length !== 1 || param.type !== 'Identifier') return
  if (body.type !== 'TaggedTemplateExpression' || body.typeArguments) return
  if (body.tag.type !== 'Identifier' || body.tag.name !== css) return
  if (!isGivenToGlobal(ast, id.name, global)) return
  return { init, param, body }
}

/** Whether every read of `name` is in the `styles` of a `Global` element: the value, or one of its list. */
function isGivenToGlobal(ast: File, name: string, global: string): boolean {
  const reads = findReferences(ast, name)
  return (
    reads.length > 0 &&
    reads.every(({ ancestors }) => {
      const chain = [...ancestors]
      if (chain.at(-1)?.type === 'ArrayExpression') chain.pop()
      const [element, attribute, container] = chain.slice(-3)
      return (
        container?.type === 'JSXExpressionContainer' &&
        attribute.type === 'JSXAttribute' &&
        attribute.name.name === 'styles' &&
        element.type === 'JSXOpeningElement' &&
        element.name.type === 'JSXIdentifier' &&
        element.name.name === global
      )
    })
  )
}

/** The parameter typed with the theme of a style function: in place of its type, or added. */
function typeEdit(
  text: string,
  arrow: ArrowFunctionExpression,
  param: Extract<Node, { type: 'Identifier' }>,
  themeType: string
): Edit {
  const { typeAnnotation } = param
  if (typeAnnotation) {
    return { start: typeAnnotation.start!, end: typeAnnotation.end!, text: `: ${themeType}` }
  }
  // `theme => ...` takes parentheses to hold a type.
  const isWrapped = text[arrow.start!] === '('
  return isWrapped
    ? { start: param.end!, end: param.end!, text: `: ${themeType}` }
    : { start: param.start!, end: param.end!, text: `(${param.name}: ${themeType})` }
}
