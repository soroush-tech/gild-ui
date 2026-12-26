// Gild UI 0.4 gave `lightTheme` and `darkTheme` neutrals made for their own surfaces: `selectionControl`,
// which Checkbox, Radio and Switch draw their label and lines in, and `palette.default`, which text and
// icons in the neutral color are drawn in. A theme built on one of them that is the other scheme - a light
// theme on `darkTheme`, as the step `gild-ui-0.1.0` writes every light theme of
// `@soroush.tech/design-system` 2.x - takes both for the other scheme's surfaces, where 0.3 drew the three
// in its own `text.secondary`. The theme is the other scheme by its own `colorScheme` (a string, as the
// step `gild-ui-0.3.0` reads it for the skeleton), else by its own `text` or `background` taken from the
// other theme (`lightTheme.text`, as a value or spread). Where such a theme - a literal object given to
// `createTheme` or `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's engine
// entry, on `lightTheme` or `darkTheme` as `createTheme`'s first argument or a spread - does not set a
// group, the step writes its scheme's: `selectionControl: lightTheme.selectionControl`, a property no key
// of the theme can clash with, and `palette: { default: lightTheme.palette.default }` where the theme sets
// no `palette` (createTheme merges it into the base's), importing `lightTheme` when the file does not.
// What it cannot add cleanly - a theme with a spread of the app's own, which may set the group, a
// `palette` of its own with no `default`, a group `switch` that becomes its `selectionControl`, or a file
// whose code names `lightTheme` itself - is reported with the fix.
import type { Node, ObjectExpression, Program, SpreadElement } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import {
  applyEdits,
  isSourceFile,
  lineAt,
  parseSource,
  shiftLine,
  walk,
  type Edit,
} from '../gild-ui-0.1.0/source'
import { colorSchemeOf, propertyOf, trailingIndent, type Scheme } from '../gild-ui-0.3.0/skeleton'
import { readBases, type BaseName } from './palette'
import { readImports, themeObjects } from './scales'

/** The code of the report items. */
export const SCHEME_CODE = 'SCHEME-001'

const CORE_THEME = '@gild-ui/core/theme'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')

const SCHEME_OF: Record<BaseName, Scheme> = { lightTheme: 'light', darkTheme: 'dark' }
const THEME_OF: Record<Scheme, BaseName> = { light: 'lightTheme', dark: 'darkTheme' }

/** A group of the theme the step gives the theme's own scheme: what it writes, and what a person does. */
interface Group {
  name: string
  /** The property the step writes, with `theme` the local name of the theme of the scheme. */
  write: (theme: string) => string
  /** What the group draws, and how to set it, with `theme` the name of the theme of the scheme. */
  fix: (theme: BaseName) => string
}

const SELECTION_CONTROL: Group = {
  name: 'selectionControl',
  write: (theme) => `selectionControl: ${theme}.selectionControl`,
  fix: (theme) =>
    `Checkbox, Radio and Switch draw their label and lines in selectionControl.color: give the theme selectionControl: ${theme}.selectionControl, or, to keep the look of 0.3, which drew them in text.secondary, { ...${theme}.selectionControl, color: <its text.secondary> }.`,
}

const PALETTE_DEFAULT: Group = {
  name: 'palette.default',
  write: (theme) => `palette: { default: ${theme}.palette.default }`,
  fix: (theme) =>
    `Text and icons in palette.default - an outlined or a text Button, a MenuItem, the value of a field, a selected Tab, and Checkbox, Radio and Switch given color="default" - do not read on its surfaces: give the theme palette: { ...its palette, default: ${theme}.palette.default }.`,
}

/** A group a theme takes for the other scheme: where it is reported, and why the step left it, if it did. */
interface Inherited {
  group: Group
  offset: number
  /** Why the step does not write the group; none when it can. */
  reason?: string
}

interface Found {
  offset: number
  detail: string
}

/** Reads the themes of one file on the other scheme's theme, and plans the groups each lacks. */
class SchemePlan {
  readonly edits: Edit[] = []
  readonly found: Found[] = []
  /** The theme of each scheme the step imports, to import it once. */
  private readonly imported = new Set<BaseName>()

  constructor(
    private readonly text: string,
    private readonly bases: ReadonlyMap<string, BaseName>,
    private readonly program: Program
  ) {}

  /** The theme of Gild UI `node` is (`darkTheme`), or, with `group`, whose group it reads (`lightTheme.text`). */
  private gildOf(node: Node, group?: string): BaseName | undefined {
    let theme = node
    if (group !== undefined) {
      if (theme.type !== 'MemberExpression' || theme.property.type !== 'Identifier')
        return undefined
      if (theme.property.name !== group) return undefined
      theme = theme.object
    }
    return theme.type === 'Identifier' ? this.bases.get(theme.name) : undefined
  }

  /** The theme of Gild UI a theme's own `group` is taken from: `text: lightTheme.text`, or spread in it. */
  private takenFrom(theme: ObjectExpression, group: string): BaseName | undefined {
    const value = propertyOf(theme, group)?.value
    if (value?.type !== 'ObjectExpression') return value && this.gildOf(value, group)
    let from: BaseName | undefined
    for (const member of value.properties) {
      if (member.type === 'SpreadElement') from = this.gildOf(member.argument, group) ?? from
    }
    return from
  }

  /** The scheme a theme says it is, and how it says it. */
  private schemeOf(theme: ObjectExpression): { scheme: Scheme; how: string } | undefined {
    const scheme = colorSchemeOf(theme)
    if (scheme !== undefined) return { scheme, how: `its colorScheme is '${scheme}'` }
    for (const group of ['text', 'background']) {
      const from = this.takenFrom(theme, group)
      if (from !== undefined) return { scheme: SCHEME_OF[from], how: `its ${group} is ${from}'s` }
    }
    return undefined
  }

  /** Whether the code of the file names `name`: a binding of its own, a reference, a key or a type. */
  private isNamed(name: string): boolean {
    let isNamed = false
    walk(this.program, (node) => {
      if (node.type === 'Identifier' && node.name === name) isNamed = true
    })
    return isNamed
  }

  /** The local name of `name` in the file, imported by the step when the file does not import it; `undefined` when the name is taken. */
  private localOf(name: BaseName): string | undefined {
    for (const [local, base] of this.bases) if (base === name) return local
    if (this.imported.has(name)) return name
    if (this.isNamed(name)) return undefined
    const declaration = this.program.body.find(
      (statement) =>
        statement.type === 'ImportDeclaration' &&
        statement.source.value === CORE_THEME &&
        statement.importKind !== 'type' &&
        statement.specifiers.some((specifier) => specifier.type === 'ImportSpecifier')
    )
    // A theme on lightTheme or darkTheme names one imported from the core's theme, by name.
    const last = (declaration as { specifiers: Node[] }).specifiers.at(-1)!
    this.edits.push({ start: last.end!, end: last.end!, text: `, ${name}` })
    this.imported.add(name)
    return name
  }

  /** The groups of a theme on `base` that is the other scheme, which it does not set itself. */
  private inheritedOf(theme: ObjectExpression, spreads: SpreadElement[], scheme: Scheme) {
    const hidden = spreads.some((spread) => this.gildOf(spread.argument) === undefined)
    const fromSpread = 'it takes keys from a spread, which may set it'
    const inherited: Inherited[] = []
    if (!propertyOf(theme, 'selectionControl')) {
      let reason: string | undefined
      if (propertyOf(theme, 'switch')) {
        reason = 'it sets the group switch, which becomes its selectionControl (SEL-001)'
      } else if (hidden) reason = fromSpread
      inherited.push({ group: SELECTION_CONTROL, offset: theme.start!, reason })
    }
    const palette = propertyOf(theme, 'palette')
    if (palette === undefined) {
      inherited.push({
        group: PALETTE_DEFAULT,
        offset: theme.start!,
        reason: hidden ? fromSpread : undefined,
      })
    } else if (!this.setsDefault(palette.value, THEME_OF[scheme])) {
      inherited.push({
        group: PALETTE_DEFAULT,
        offset: palette.start!,
        reason: 'the step finds no default in its own palette',
      })
    }
    return inherited
  }

  /** Whether a theme's own `palette` sets `default`: by name, or as the palette of `theme` (`lightTheme.palette`). */
  private setsDefault(palette: Node, theme: BaseName): boolean {
    if (palette.type !== 'ObjectExpression') return this.gildOf(palette, 'palette') === theme
    if (propertyOf(palette, 'default')) return true
    return palette.properties.some(
      (member) =>
        member.type === 'SpreadElement' && this.gildOf(member.argument, 'palette') === theme
    )
  }

  /** A theme written as a literal object, on `onBase` (`createTheme`'s first argument) or a theme it spreads. */
  visitTheme(theme: ObjectExpression, onBase: BaseName | undefined) {
    const spreads = theme.properties.filter((member) => member.type === 'SpreadElement')
    const spread = spreads.findLast((member) => this.gildOf(member.argument) !== undefined)
    const base = spread ? this.gildOf(spread.argument) : onBase
    if (base === undefined) return
    const said = this.schemeOf(theme)
    if (said === undefined || said.scheme === SCHEME_OF[base]) return
    const target = THEME_OF[said.scheme]
    const inherited = this.inheritedOf(theme, spreads, said.scheme)
    const local = inherited.some(({ reason }) => reason === undefined)
      ? this.localOf(target)
      : undefined
    const written: string[] = []
    for (const { group, offset, reason } of inherited) {
      const why = reason ?? (local === undefined ? `the name ${target} is taken in this file` : '')
      if (why === '') {
        written.push(group.write(local!))
        continue
      }
      const detail = `This theme on ${base} is ${said.scheme} (${said.how}) and sets no ${group.name}, so it takes ${base}'s, made for ${SCHEME_OF[base]} surfaces; the step did not add it, as ${why}. ${group.fix(target)}`
      this.found.push({ offset, detail })
    }
    if (written.length > 0) this.edits.push(this.insert(theme, spread, written))
  }

  /** The edit that writes `properties` in a theme: after the theme of Gild UI it spreads, else first; on lines of their own when the theme has its keys on lines. */
  private insert(theme: ObjectExpression, spread: SpreadElement | undefined, properties: string[]) {
    const { text } = this
    const [first] = theme.properties
    let separator = ' '
    if (text.slice(theme.start!, first.start!).includes('\n')) {
      const eol = text.includes('\r\n') ? '\r\n' : '\n'
      separator = `${eol}${trailingIndent(text.slice(0, first.start!))}`
    }
    const joined = properties.join(`,${separator}`)
    if (spread) return { start: spread.end!, end: spread.end!, text: `,${separator}${joined}` }
    return { start: first.start!, end: first.start!, text: `${joined},${separator}` }
  }
}

/** The groups of one source file's themes on the other scheme's theme, and what it leaves to a person, on the lines of the edited text. */
function planFile(path: string, text: string): { edits: Edit[]; reports: Change[] } {
  const none = { edits: [], reports: [] }
  if (!text.includes(CORE_THEME) || !/\b(?:lightTheme|darkTheme)\b/.test(text)) return none
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so its themes on lightTheme or darkTheme were not looked at for the scheme they are: a light theme on darkTheme, or a dark one on lightTheme, sets the selectionControl and the palette.default of its own scheme by hand (selectionControl: lightTheme.selectionControl, palette: { ...its palette, default: lightTheme.palette.default }). The guide: ${GUIDE}`
    return { edits: [], reports: [{ kind: 'report', path, line: 1, code: 'PARSE', message }] }
  }
  const { body } = ast.program
  const bases = readBases(body)
  if (bases.size === 0) return none
  const { themes } = readImports(body)
  const plan = new SchemePlan(text, bases, ast.program)
  walk(ast.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const imported = themes.get(node.callee.name)
    if (imported === undefined) return
    const [first] = node.arguments
    const onBase =
      imported === 'createTheme' && first?.type === 'Identifier' ? bases.get(first.name) : undefined
    for (const theme of themeObjects(node, imported)) {
      plan.visitTheme(theme, theme === first ? undefined : onBase)
    }
  })
  const reports = plan.found
    .toSorted((a, b) => a.offset - b.offset)
    .map(({ offset, detail }): Change => ({
      kind: 'report',
      path,
      line: shiftLine(text, plan.edits, lineAt(text, offset)),
      code: SCHEME_CODE,
      message: `[${SCHEME_CODE}] ${detail} The guide: ${GUIDE}`,
    }))
  return { edits: plan.edits, reports }
}

/**
 * The selection controls and the neutral of the app's themes on the other scheme's theme of Gild UI, over
 * the files as the step leaves them (`changes`): an edit of a file edited already replaces that one, and
 * the reports of the step in a file it edits move to the lines of the edited text.
 */
export function planScheme(app: MigrationApp, changes: Change[]): Change[] {
  const planned: Change[] = []
  for (const path of app.listFiles().filter(isSourceFile)) {
    const earlier = changes.find(
      (change): change is Extract<Change, { kind: 'edit' }> =>
        change.kind === 'edit' && change.path === path
    )
    const text = earlier?.after ?? app.readFile(path)!
    const { edits, reports } = planFile(path, text)
    if (edits.length > 0) {
      for (const change of changes) {
        if (change.kind === 'report' && change.path === path && change.line !== undefined) {
          change.line = shiftLine(text, edits, change.line)
        }
      }
      const after = applyEdits(text, edits)
      if (earlier) earlier.after = after
      else planned.push({ kind: 'edit', path, after })
    }
    planned.push(...reports)
  }
  return planned
}
