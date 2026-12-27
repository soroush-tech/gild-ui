// Gild UI 0.3 writes the lengths of a theme with `px()` and `rem()`, the helpers of its engine: the same
// text on the web (`'8px'`, `'1.5rem'`) and a number on a phone, wherever the length sits, so the engine
// is given no list of length keys any more. In an app's own themes - a literal object given to
// `createTheme` or `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's engine
// entry - a length written as text in px or rem becomes the helper's call, imported from where the
// theme function came from, and `lengthKeys` and `timeKeys` go from a `configure` call. A length the
// step cannot read, a unit a phone has no equivalent for, and a bare number the engine gives px through
// the deprecated key list are reported.
import type {
  CallExpression,
  ImportDeclaration,
  Node,
  ObjectExpression,
  ObjectProperty,
  SpreadElement,
  Statement,
} from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import {
  applyEdits,
  isSourceFile,
  lineAt,
  nameOfKey,
  parseSource,
  walk,
  type Edit,
} from '../gild-ui-0.1.0/source'

/** The codes of the report items, a kind of their own. */
export const COMPUTED_CODE = 'LEN-001'
export const UNIT_CODE = 'LEN-002'
export const NUMBER_CODE = 'LEN-003'

const CORE_THEME = '@gild-ui/core/theme'
/** The packages of a platform: `defineTheme` and `configure` are on `<package>/engine`, the helpers on its root. */
const PLATFORMS = [
  '@gild-ui/react',
  '@gild-ui/vue',
  '@gild-ui/react-native',
  '@gild-ui/react-hybrid',
]
/** The modules that export `px` and `rem` from 0.3 on. */
const HELPER_SOURCES = new Set([CORE_THEME, ...PLATFORMS, '@gild-ui/react/css'])
const HELPERS = ['px', 'rem'] as const
type Helper = (typeof HELPERS)[number]

/** The scales of a theme whose every step is a length. */
const SCALES = new Set([
  'space',
  'radii',
  'borderWidths',
  'fontSizes',
  'icon',
  'avatar',
  'letterSpacings',
  'breakpoints',
])
/** The scales whose bare numbers the engine gives px on the web through its deprecated key list. */
const NUMBER_SCALES = new Set(['space', 'radii', 'borderWidths', 'fontSizes'])
/** The members of `layout` that are lengths; a number there is a step of `space`. */
const LAYOUT_LENGTHS = new Set(['width', 'railWidth', 'maxWidth', 'top', 'bottom'])
/** The options of `configure` the engine no longer takes. */
const REMOVED_OPTIONS = new Set(['lengthKeys', 'timeKeys'])

/** A length in px or rem, or `0`: what the step rewrites. */
const REWRITTEN = /^(-?(?:\d+(?:\.\d+)?|\.\d+))(px|rem)$/
/** The units a phone does not read. */
const WEB_UNITS = new Set([
  'em',
  'ex',
  'ch',
  'vw',
  'vh',
  'vmin',
  'vmax',
  'svh',
  'lvh',
  'dvh',
  'cm',
  'mm',
  'in',
  'pt',
  'pc',
])
/** A number and the letters of its unit. */
const NUMBER_AND_UNIT = /^-?(?:\d+(?:\.\d+)?|\.\d+)([a-z]+)$/i
/** A value the browser computes. */
const COMPUTED = /^(?:calc|var|min|max|clamp)\(/i
/** Whether `text` is a length in a unit a phone does not read, or a value the browser computes. */
const isWebOnly = (text: string) =>
  COMPUTED.test(text) || WEB_UNITS.has(NUMBER_AND_UNIT.exec(text)?.[1].toLowerCase() ?? '')

const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-02-to-03')
const FIX: Record<string, string> = {
  [COMPUTED_CODE]: `The step writes a length written as text in px or rem ('8px', '1.5rem') with px() or rem() of ${CORE_THEME}, and left this one: if it holds such a length, write it with them by hand (px(8), rem(1.5)), so that a phone reads it as a number.`,
  [UNIT_CODE]: `A phone reads a length in px or rem only: if the theme runs on a phone, write it with px() or rem() of ${CORE_THEME}; for the web alone it can stay.`,
  [NUMBER_CODE]: `The engine gives such a number px on the web through its list of length keys, which it deprecates and warns about in development: write the numbers with px() of ${CORE_THEME} (px(12, 14, 16)). Where the app reads the real value with useTheme(), it then reads '12px' on the web.`,
}

interface Found {
  offset: number
  code: string
  detail: string
}

/** What the imports of a file name: the theme functions, `configure`, and what needs no rewrite. */
interface Bindings {
  /** The local name of each theme function, with the module it came from and its own name. */
  themes: Map<string, { source: string; imported: string }>
  /** The local names of `configure` of a platform's engine. */
  configures: Set<string>
  /** The local names of the values of `@gild-ui/core/theme` (`lightTheme`, `spacing`): their lengths are written already. */
  gild: Set<string>
  /** The local name of each helper the file imports from Gild UI. */
  helpers: Map<Helper, string>
  /** Every name bound at the top of the file. */
  taken: Set<string>
}

const THEME_FUNCTIONS: Record<string, readonly string[]> = {
  [CORE_THEME]: ['createTheme', 'defineThemes'],
  ...Object.fromEntries(PLATFORMS.map((name) => [`${name}/engine`, ['defineTheme']])),
}

/** The names a statement binds at the top of the file. */
function boundNames(statement: Statement): string[] {
  const declaration =
    statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration'
      ? statement.declaration
      : statement
  if (!declaration) return []
  if (declaration.type === 'VariableDeclaration') {
    return declaration.declarations.flatMap(({ id }) => (id.type === 'Identifier' ? [id.name] : []))
  }
  if (
    (declaration.type === 'FunctionDeclaration' || declaration.type === 'ClassDeclaration') &&
    declaration.id
  ) {
    return [declaration.id.name]
  }
  return []
}

/** Where a value `imported` from `source` as `local` goes: a theme function, `configure` of a platform, a helper, or a value of the core's theme. */
function bindImported(bindings: Bindings, source: string, imported: string, local: string) {
  if (THEME_FUNCTIONS[source]?.includes(imported)) {
    bindings.themes.set(local, { source, imported })
  } else if (imported === 'configure' && source.endsWith('/engine')) {
    if (PLATFORMS.includes(source.slice(0, -'/engine'.length))) bindings.configures.add(local)
  } else if (HELPER_SOURCES.has(source) && HELPERS.includes(imported as Helper)) {
    bindings.helpers.set(imported as Helper, local)
  } else if (source === CORE_THEME) bindings.gild.add(local)
}

/** The names one import binds, and where each value it imports by name goes. */
function bindImport(bindings: Bindings, statement: ImportDeclaration) {
  const source = statement.source.value
  for (const specifier of statement.specifiers) {
    const local = specifier.local.name
    bindings.taken.add(local)
    if (specifier.type !== 'ImportSpecifier') continue
    if (statement.importKind === 'type' || specifier.importKind === 'type') continue
    bindImported(bindings, source, nameOfKey(specifier.imported)!, local)
  }
}

function readBindings(statements: Statement[]): Bindings {
  const bindings: Bindings = {
    themes: new Map(),
    configures: new Set(),
    gild: new Set(),
    helpers: new Map(),
    taken: new Set(),
  }
  for (const statement of statements) {
    for (const name of boundNames(statement)) bindings.taken.add(name)
    if (statement.type === 'ImportDeclaration') bindImport(bindings, statement)
  }
  return bindings
}

/** Reads the themes of one file and plans its rewrites. */
class LengthPlan {
  readonly edits: Edit[] = []
  readonly found: Found[] = []
  /** The lengths to write with a helper: the node, the helper and the number. */
  private readonly lengths: { node: Node; helper: Helper; value: string }[] = []

  constructor(
    private readonly text: string,
    private readonly bindings: Bindings
  ) {}

  private report(node: Node, code: string, detail: string) {
    this.found.push({ offset: node.start!, code, detail })
  }

  /** Whether `node` needs no rewrite: a helper's call, `spacing()`, or a value of Gild UI's themes. */
  private isWritten(node: Node): boolean {
    const { helpers, gild } = this.bindings
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
      return [...helpers.values()].includes(node.callee.name) || gild.has(node.callee.name)
    }
    let object: Node = node
    while (object.type === 'MemberExpression') object = object.object
    return object !== node && object.type === 'Identifier' && gild.has(object.name)
  }

  /** The text of a string or a template with no expression, else `undefined`. */
  private static textOf(node: Node): string | undefined {
    if (node.type === 'StringLiteral') return node.value
    if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
      return node.quasis[0].value.cooked as string
    }
    return undefined
  }

  /** One length of `scale`: rewritten, accepted, or reported. Answers whether it is a bare number the engine gives px. */
  private visitLength(node: Node, scale: string): boolean {
    const text = LengthPlan.textOf(node)
    if (text !== undefined) {
      const match = REWRITTEN.exec(text.trim())
      if (match) {
        this.lengths.push({ node, helper: match[2] as Helper, value: String(Number(match[1])) })
      } else if (text.trim() === '0') {
        this.lengths.push({ node, helper: 'px', value: '0' })
      } else if (isWebOnly(text.trim()) && !(scale === 'letterSpacings' && text.endsWith('em'))) {
        this.report(node, UNIT_CODE, `\`${text}\` in \`${scale}\` is a length of the web alone.`)
      }
      return false
    }
    const number = node.type === 'UnaryExpression' && node.operator === '-' ? node.argument : node
    if (number.type === 'NumericLiteral') return NUMBER_SCALES.has(scale) && number.value !== 0
    if (!this.isWritten(node)) {
      this.report(node, COMPUTED_CODE, `This length of \`${scale}\` is computed.`)
    }
    return false
  }

  private visitSpread(spread: SpreadElement, scale: string) {
    if (!this.isWritten(spread.argument)) {
      this.report(
        spread,
        COMPUTED_CODE,
        `A spread into \`${scale}\` brings lengths from elsewhere.`
      )
    }
  }

  /** A scale of lengths: each step, and one report for its bare numbers. */
  private visitScale(value: Node, scale: string) {
    const numbers: Node[] = []
    const visit = (member: Node | null) => {
      if (member === null) return
      if (member.type === 'SpreadElement') this.visitSpread(member, scale)
      else if (this.visitLength(member, scale)) numbers.push(member)
    }
    if (value.type === 'ObjectExpression') {
      for (const member of value.properties) {
        if (member.type === 'ObjectProperty') visit(member.value)
        else visit(member)
      }
    } else if (value.type === 'ArrayExpression') {
      value.elements.forEach(visit)
    } else if (!this.isWritten(value)) {
      this.report(value, COMPUTED_CODE, `\`${scale}\` is not written as its lengths here.`)
    }
    if (numbers.length > 0) {
      const first = this.text.slice(numbers[0].start!, numbers[0].end!)
      this.report(numbers[0], NUMBER_CODE, `\`${scale}\` holds a bare number (${first}).`)
    }
  }

  /** `layout`: the lengths at any depth, a panel's widths and the bars. */
  private visitLayout(value: Node) {
    if (value.type !== 'ObjectExpression') return
    for (const member of value.properties) {
      if (member.type !== 'ObjectProperty') continue
      const name = nameOfKey(member.key)
      if (member.value.type === 'ObjectExpression') this.visitLayout(member.value)
      else if (name !== undefined && LAYOUT_LENGTHS.has(name)) {
        this.visitLength(member.value, 'layout')
      }
    }
  }

  /** A theme written as a literal object: its scales of lengths, `blur` and `layout`. */
  visitTheme(theme: ObjectExpression) {
    for (const member of theme.properties) {
      if (member.type !== 'ObjectProperty' || member.computed) continue
      const name = nameOfKey(member.key)
      if (name === 'blur') this.visitLength(member.value, 'blur')
      else if (name === 'layout') this.visitLayout(member.value)
      else if (name !== undefined && SCALES.has(name)) this.visitScale(member.value, name)
    }
  }

  /** A call of a theme function: each theme it is given as a literal object. */
  visitThemeCall(call: CallExpression, imported: string) {
    const [first] = call.arguments
    if (imported === 'defineThemes') {
      if (first?.type !== 'ObjectExpression') return
      for (const member of first.properties) {
        if (member.type === 'ObjectProperty' && member.value.type === 'ObjectExpression') {
          this.visitTheme(member.value)
        }
      }
      return
    }
    call.arguments.forEach((argument, index) => {
      if (argument.type === 'ObjectExpression') this.visitTheme(argument)
      else if (index > 0 && argument.type === 'Identifier' && !this.isWritten(argument)) {
        this.report(
          argument,
          COMPUTED_CODE,
          `The theme given to \`${imported}\` is not written in the call.`
        )
      }
    })
  }

  /** A `configure` call: `lengthKeys` and `timeKeys` go from its options. */
  visitConfigure(call: CallExpression) {
    const [options] = call.arguments
    if (options?.type !== 'ObjectExpression') return
    const removed = options.properties.filter(
      (member): member is ObjectProperty =>
        member.type === 'ObjectProperty' && REMOVED_OPTIONS.has(nameOfKey(member.key) ?? '')
    )
    if (removed.length === 0) return
    if (removed.length === options.properties.length) {
      this.edits.push({ start: options.start!, end: options.end!, text: '{}' })
      return
    }
    for (const member of removed) this.edits.push(this.removal(options, member))
  }

  /** The edit that takes `member` out of `object`: its own line when it has one, else with its comma. */
  private removal(object: ObjectExpression, member: ObjectProperty): Edit {
    const { text } = this
    const lineStart = text.lastIndexOf('\n', member.start! - 1) + 1
    const after = /^,?[ \t]*\r?\n/.exec(text.slice(member.end!))
    if (/^[ \t]*$/.test(text.slice(lineStart, member.start!)) && after) {
      return { start: lineStart, end: member.end! + after[0].length, text: '' }
    }
    const index = object.properties.indexOf(member)
    if (index > 0) return { start: object.properties[index - 1].end!, end: member.end!, text: '' }
    return { start: member.start!, end: object.properties[1].start!, text: '' }
  }

  /**
   * The rewrites of the lengths, with the helpers' import: into the file's import of `target`, or a
   * new one after its imports. A helper whose name the file binds to something else is reported.
   */
  writeLengths(statements: Statement[], target: string) {
    const { helpers, taken } = this.bindings
    const names = new Map<Helper, string>()
    const missing: Helper[] = []
    for (const { node, helper, value } of this.lengths) {
      let name = names.get(helper) ?? helpers.get(helper)
      if (name === undefined && !taken.has(helper)) {
        name = helper
        missing.push(helper)
      }
      if (name === undefined) {
        this.report(node, COMPUTED_CODE, `\`${helper}\` is a name of this file already.`)
        continue
      }
      names.set(helper, name)
      this.edits.push({ start: node.start!, end: node.end!, text: `${name}(${value})` })
    }
    if (missing.length > 0) this.edits.push(this.importEdit(statements, target, missing))
  }

  private importEdit(statements: Statement[], target: string, names: Helper[]): Edit {
    const { text } = this
    const eol = text.includes('\r\n') ? '\r\n' : '\n'
    const imports = statements.filter((s): s is ImportDeclaration => s.type === 'ImportDeclaration')
    const into = imports.find(
      ({ source, importKind, specifiers }) =>
        source.value === target &&
        importKind !== 'type' &&
        specifiers.length > 0 &&
        specifiers.every(({ type }) => type === 'ImportSpecifier')
    )
    if (into) {
      const last = into.specifiers.at(-1)!
      const isMultiline = text.slice(into.start!, into.specifiers[0].start!).includes('\n')
      const indent = trailingIndent(text.slice(0, last.start!))
      const hasComma = /^\s*,/.test(text.slice(last.end!))
      const at = hasComma ? text.indexOf(',', last.end!) + 1 : last.end!
      const items = names.map((name) => (isMultiline ? `${eol}${indent}${name}` : ` ${name}`))
      const joined = hasComma ? items.map((item) => `${item},`).join('') : `,${items.join(',')}`
      return { start: at, end: at, text: joined }
    }
    // The file imports its theme function, so it has an import to follow, in its quotes and semicolons.
    const anchor = imports.at(-1)!
    const quote = text[anchor.source.start!]
    const semi = text[anchor.end! - 1] === ';' ? ';' : ''
    const line = `import { ${names.join(', ')} } from ${quote}${target}${quote}${semi}`
    return { start: anchor.end!, end: anchor.end!, text: `${eol}${line}` }
  }
}

/** The spaces and tabs `text` ends with. */
function trailingIndent(text: string): string {
  let start = text.length
  while (start > 0 && (text[start - 1] === ' ' || text[start - 1] === '\t')) start -= 1
  return text.slice(start)
}

/** Where a file takes the helpers from: the core's theme entry, else the root of the platform its theme function came from. */
function helperSource(bindings: Bindings): string {
  const sources = [...bindings.themes.values()].map(({ source }) => source)
  if (sources.includes(CORE_THEME)) return CORE_THEME
  return sources[0].slice(0, -'/engine'.length)
}

const report = (path: string, text: string, { offset, code, detail }: Found): Change => ({
  kind: 'report',
  path,
  line: lineAt(text, offset),
  code,
  message: `[${code}] ${detail} ${FIX[code]} The guide: ${GUIDE}`,
})

/** The rewrites of one source file, and what it leaves to a person. */
function planFile(path: string, text: string): Change[] {
  if (!text.includes('@gild-ui/') || !/\b(?:createTheme|defineThemes?|configure)\b/.test(text)) {
    return []
  }
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so its themes were not looked at: write the lengths of a theme with px() and rem() of ${CORE_THEME} by hand. The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const statements = ast.program.body
  const bindings = readBindings(statements)
  if (bindings.themes.size === 0 && bindings.configures.size === 0) return []
  const plan = new LengthPlan(text, bindings)
  walk(ast.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const { name } = node.callee
    const theme = bindings.themes.get(name)
    if (theme !== undefined) plan.visitThemeCall(node, theme.imported)
    else if (bindings.configures.has(name)) plan.visitConfigure(node)
  })
  if (bindings.themes.size > 0) plan.writeLengths(statements, helperSource(bindings))
  plan.found.sort((a, b) => a.offset - b.offset)
  const reports = plan.found.map((found) => report(path, text, found))
  if (plan.edits.length === 0) return reports
  return [{ kind: 'edit', path, after: applyEdits(text, plan.edits) }, ...reports]
}

/** The lengths of the app's themes, and the options of `configure` the engine no longer takes. */
export function planLengths(app: MigrationApp): Change[] {
  return app
    .listFiles()
    .filter(isSourceFile)
    .flatMap((path) => planFile(path, app.readFile(path)!))
}
