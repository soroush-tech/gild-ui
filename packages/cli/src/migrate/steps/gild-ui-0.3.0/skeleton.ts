// Gild UI 0.3 fills a Skeleton with a token of its own, `skeleton.base`, beside `skeleton.highlight`:
// it was a veil of `text.primary`, which a brand colour of the text tinted. A theme on `lightTheme` or
// `darkTheme` takes theirs; a theme that sets `skeleton` in full - one on `baseTheme`, or a literal theme
// of `defineThemes` - must set it, or it fails to type-check. Where such a theme sets `skeleton` with no
// `base`, the step adds Gild UI's own neutral fill when the theme is light or dark by its `colorScheme`,
// its entry of `defineThemes` or the name of its variable; anything else it reports. A theme on
// `lightTheme` or `darkTheme` whose own `colorScheme` is the other scheme (a light theme on `darkTheme`,
// as the first step writes a light theme of `@soroush.tech/design-system` 2.x) would take a fill for
// the other scheme's surfaces: where it sets `skeleton` with no `base`, the step adds the fill of its own
// scheme. It never copies the colour of the text.
import type {
  CallExpression,
  Node,
  ObjectExpression,
  ObjectProperty,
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

/** The code of the report item. */
export const SKELETON_CODE = 'SKEL-001'

/** `skeleton.base` of `lightTheme` and `darkTheme`: `alpha('#1A1A1A', 0.11)` and `alpha('#F2F2F2', 0.11)`. */
export const SKELETON_BASE = { light: '#1A1A1A1C', dark: '#F2F2F21C' } as const
export type Scheme = keyof typeof SKELETON_BASE

const CORE_THEME = '@gild-ui/core/theme'
/** The themes of Gild UI whose `skeleton` has a `base`. */
const GILD_THEMES = new Set(['lightTheme', 'darkTheme'])

const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-02-to-03')
const FIX = `Gild UI 0.3 fills a Skeleton with skeleton.base, which this theme must set: give it a neutral colour that shows on the theme's surfaces, not the colour of the text (lightTheme and darkTheme take alpha('#1A1A1A', 0.11) and alpha('#F2F2F2', 0.11)).`

/** What the imports of `@gild-ui/core/theme` name in a file. */
interface Bindings {
  createThemes: Set<string>
  defineThemes: Set<string>
  baseThemes: Set<string>
  /** The local names of `lightTheme` and `darkTheme`. */
  gild: Set<string>
  /** The scheme of each of them, by local name. */
  schemes: Map<string, Scheme>
}

/** The set of `Bindings` a name imported from `@gild-ui/core/theme` goes in, if any. */
function bindingOf(imported: string): Exclude<keyof Bindings, 'schemes'> | undefined {
  if (imported === 'createTheme') return 'createThemes'
  if (imported === 'defineThemes') return 'defineThemes'
  if (imported === 'baseTheme') return 'baseThemes'
  return GILD_THEMES.has(imported) ? 'gild' : undefined
}

/** The value imports of `@gild-ui/core/theme`, as imported and local names. */
function* coreThemeImports(statements: Statement[]) {
  for (const statement of statements) {
    if (statement.type !== 'ImportDeclaration' || statement.source.value !== CORE_THEME) continue
    if (statement.importKind === 'type') continue
    for (const specifier of statement.specifiers) {
      if (specifier.type !== 'ImportSpecifier' || specifier.importKind === 'type') continue
      yield { imported: nameOfKey(specifier.imported)!, local: specifier.local.name }
    }
  }
}

function readBindings(statements: Statement[]): Bindings | undefined {
  const bindings: Bindings = {
    createThemes: new Set(),
    defineThemes: new Set(),
    baseThemes: new Set(),
    gild: new Set(),
    schemes: new Map(),
  }
  let found = false
  for (const { imported, local } of coreThemeImports(statements)) {
    const binding = bindingOf(imported)
    if (!binding) continue
    bindings[binding].add(local)
    if (binding === 'gild')
      bindings.schemes.set(local, imported === 'lightTheme' ? 'light' : 'dark')
    found = true
  }
  return found ? bindings : undefined
}

/** The words of a name: `brandLightTheme` and `BRAND_LIGHT` are `brand`, `light`, ... */
const wordsOf = (name: string) =>
  name
    .split(/[^A-Za-z]+|(?<=[a-z])(?=[A-Z])/)
    .filter(Boolean)
    .map((word) => word.toLowerCase())

/** `light` or `dark` when the name says one of them alone, else `undefined`. */
function schemeOfName(name: string | undefined): Scheme | undefined {
  if (name === undefined) return undefined
  const words = wordsOf(name)
  const isLight = words.includes('light')
  const isDark = words.includes('dark')
  if (isLight === isDark) return undefined
  return isLight ? 'light' : 'dark'
}

/** The property `name` of an object literal, written by name. */
export const propertyOf = (object: ObjectExpression, name: string): ObjectProperty | undefined =>
  object.properties.find(
    (member): member is ObjectProperty =>
      member.type === 'ObjectProperty' && !member.computed && nameOfKey(member.key) === name
  )

/** The spaces and tabs `text` ends with. */
export function trailingIndent(text: string): string {
  let start = text.length
  while (start > 0 && (text[start - 1] === ' ' || text[start - 1] === '\t')) start -= 1
  return text.slice(start)
}

/** `light` or `dark` when the theme says so with its own `colorScheme`, a string. */
export function colorSchemeOf(theme: ObjectExpression): Scheme | undefined {
  const value = propertyOf(theme, 'colorScheme')?.value
  if (value?.type !== 'StringLiteral') return undefined
  return value.value === 'light' || value.value === 'dark' ? value.value : undefined
}

interface Found {
  offset: number
  detail: string
}

/** Reads the themes of one file that set `skeleton` in full, and plans the `base` each lacks. */
class SkeletonPlan {
  readonly edits: Edit[] = []
  readonly found: Found[] = []

  constructor(
    private readonly text: string,
    private readonly bindings: Bindings,
    private readonly quote: string
  ) {}

  private report(node: Node, detail: string) {
    this.found.push({ offset: node.start!, detail })
  }

  /** Whether `node` is a value of Gild UI's themes, or one of them: `darkTheme.skeleton`. */
  private isGild(node: Node): boolean {
    let object = node
    while (object.type === 'MemberExpression') object = object.object
    return object.type === 'Identifier' && this.bindings.gild.has(object.name)
  }

  /** Whether an object literal spreads a value of somewhere other than Gild UI's themes. */
  private spreadsOther(object: ObjectExpression): boolean {
    return object.properties.some(
      (member) => member.type === 'SpreadElement' && !this.isGild(member.argument)
    )
  }

  /** A theme that sets `skeleton` in full: `isOnBase` for the overrides of `createTheme(baseTheme, ...)`. */
  visitTheme(theme: ObjectExpression, hint: Scheme | undefined, isOnBase: boolean) {
    const skeleton = propertyOf(theme, 'skeleton')
    if (!skeleton) {
      if (isOnBase && this.spreadsOther(theme)) {
        this.report(
          theme,
          'This theme on `baseTheme` takes its `skeleton` from a spread, so the step cannot see whether it has `base`.'
        )
      }
      return
    }
    const { value } = skeleton
    if (value.type !== 'ObjectExpression') {
      if (!this.isGild(value)) {
        this.report(
          value,
          '`skeleton` is not written here, so the step cannot see whether it has `base`.'
        )
      }
      return
    }
    if (propertyOf(value, 'base')) return
    const spreads = value.properties.filter((member) => member.type === 'SpreadElement')
    if (spreads.some((spread) => this.isGild(spread.argument))) return
    if (spreads.length > 0) {
      this.report(
        value,
        '`skeleton` takes keys from a spread, so the step cannot see whether it has `base`.'
      )
      return
    }
    const scheme = colorSchemeOf(theme) ?? hint
    if (scheme === undefined) {
      this.report(
        skeleton,
        'This theme sets `skeleton` with no `base`, and the step cannot tell whether it is light or dark.'
      )
      return
    }
    this.edits.push(this.insertBase(value, SKELETON_BASE[scheme]))
  }

  /**
   * The overrides of `createTheme(lightTheme, ...)` or `createTheme(darkTheme, ...)` (`onScheme`, the
   * scheme of the theme they are on) whose own `colorScheme` is the other scheme: such a theme takes the
   * `base` of the theme it is on, a fill for the other scheme's surfaces, where 0.2 drew the colour of its
   * own text. Where it sets `skeleton` with no `base` and no spread, the `base` of its own scheme is
   * written; anything else is left as it is.
   */
  visitOtherScheme(theme: ObjectExpression, onScheme: Scheme) {
    const scheme = colorSchemeOf(theme)
    if (scheme === undefined || scheme === onScheme) return
    const value = propertyOf(theme, 'skeleton')?.value
    if (value?.type !== 'ObjectExpression' || propertyOf(value, 'base')) return
    if (value.properties.some((member) => member.type === 'SpreadElement')) return
    this.edits.push(this.insertBase(value, SKELETON_BASE[scheme]))
  }

  /** The edit that writes `base` first in `skeleton`: on a line of its own when the object has its keys on lines. */
  private insertBase(skeleton: ObjectExpression, color: string): Edit {
    const { text, quote } = this
    const base = `base: ${quote}${color}${quote}`
    const [first] = skeleton.properties
    if (first === undefined)
      return { start: skeleton.start!, end: skeleton.end!, text: `{ ${base} }` }
    if (!text.slice(skeleton.start!, first.start!).includes('\n')) {
      return { start: first.start!, end: first.start!, text: `${base}, ` }
    }
    const eol = text.includes('\r\n') ? '\r\n' : '\n'
    const indent = trailingIndent(text.slice(0, first.start!))
    return { start: first.start!, end: first.start!, text: `${base},${eol}${indent}` }
  }
}

/** The name a call is given: the variable it initializes, or its key in a `defineThemes` call. */
function nameOfPlace(
  node: Node,
  ancestors: readonly Node[],
  defineThemes: Set<string>
): string | undefined {
  const parent = ancestors.at(-1)
  if (parent?.type === 'VariableDeclarator') {
    return parent.id.type === 'Identifier' ? parent.id.name : undefined
  }
  if (parent?.type !== 'ObjectProperty' || parent.value !== node || parent.computed)
    return undefined
  const [object, call] = ancestors.slice(-3, -1).toReversed()
  const isEntry =
    object?.type === 'ObjectExpression' &&
    call?.type === 'CallExpression' &&
    call.callee.type === 'Identifier' &&
    defineThemes.has(call.callee.name) &&
    call.arguments[0] === object
  return isEntry ? nameOfKey(parent.key) : undefined
}

const report = (path: string, text: string, { offset, detail }: Found): Change => ({
  kind: 'report',
  path,
  line: lineAt(text, offset),
  code: SKELETON_CODE,
  message: `[${SKELETON_CODE}] ${detail} ${FIX} The guide: ${GUIDE}`,
})

/** A call of `createTheme`: a theme on the other scheme's theme, or one on `baseTheme` that sets every color. */
function visitCreateTheme(
  plan: SkeletonPlan,
  bindings: Bindings,
  call: CallExpression,
  ancestors: readonly Node[]
) {
  const [base, overrides] = call.arguments
  if (base?.type !== 'Identifier') return
  const onScheme = bindings.schemes.get(base.name)
  if (onScheme !== undefined && overrides?.type === 'ObjectExpression') {
    plan.visitOtherScheme(overrides, onScheme)
  }
  if (!bindings.baseThemes.has(base.name)) return
  const hint = schemeOfName(nameOfPlace(call, ancestors, bindings.defineThemes))
  if (overrides?.type === 'ObjectExpression') plan.visitTheme(overrides, hint, true)
  else if (overrides !== undefined) {
    plan.found.push({
      offset: overrides.start!,
      detail:
        'The theme given to `createTheme(baseTheme, ...)` is not written in the call, so the step cannot see whether its `skeleton` has `base`.',
    })
  }
}

/** A call of `defineThemes`: each theme it is given as a literal object, its scheme guessed from its key. */
function visitDefineThemes(plan: SkeletonPlan, call: CallExpression) {
  const [themes] = call.arguments
  if (themes?.type !== 'ObjectExpression') return
  for (const member of themes.properties) {
    if (member.type !== 'ObjectProperty' || member.value.type !== 'ObjectExpression') continue
    plan.visitTheme(member.value, schemeOfName(nameOfKey(member.key)), false)
  }
}

/** The `base` of the skeletons of one source file, and what it leaves to a person. */
function planFile(path: string, text: string): Change[] {
  if (!text.includes(CORE_THEME) || !/\b(?:createTheme|defineThemes)\b/.test(text)) return []
  // A file that does not parse is reported by the lengths of the same step.
  const ast = parseSource(path, text)
  if (!ast) return []
  const bindings = readBindings(ast.program.body)
  if (!bindings) return []
  const quote = readQuote(ast.program.body, text)
  const plan = new SkeletonPlan(text, bindings, quote)
  walk(ast.program, (node, ancestors) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const { name } = node.callee
    if (bindings.createThemes.has(name)) visitCreateTheme(plan, bindings, node, ancestors)
    else if (bindings.defineThemes.has(name)) visitDefineThemes(plan, node)
  })
  plan.found.sort((a, b) => a.offset - b.offset)
  const reports = plan.found.map((found) => report(path, text, found))
  if (plan.edits.length === 0) return reports
  return [{ kind: 'edit', path, after: applyEdits(text, plan.edits) }, ...reports]
}

/** The quote of the file's import of the core's theme, which the step writes its colour in. */
function readQuote(statements: Statement[], text: string): string {
  const source = statements.find(
    (statement) => statement.type === 'ImportDeclaration' && statement.source.value === CORE_THEME
  )!
  return text[(source as { source: Node }).source.start!]
}

/**
 * The `base` of the skeletons of the app's themes, over the files as the step leaves them (`edited`, by
 * path): an edit of a file edited already replaces that one, as one edit.
 */
export function planSkeleton(app: MigrationApp, changes: Change[]): Change[] {
  const edited = new Map(
    changes.flatMap((change) => (change.kind === 'edit' ? [[change.path, change.after]] : []))
  )
  const planned: Change[] = []
  for (const path of app.listFiles().filter(isSourceFile)) {
    for (const change of planFile(path, edited.get(path) ?? app.readFile(path)!)) {
      const earlier =
        change.kind === 'edit'
          ? changes.find((item) => item.kind === 'edit' && item.path === change.path)
          : undefined
      if (earlier?.kind === 'edit' && change.kind === 'edit') earlier.after = change.after
      else planned.push(change)
    }
  }
  return planned
}
