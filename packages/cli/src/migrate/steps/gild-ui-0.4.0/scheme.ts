// Gild UI 0.4 gave `lightTheme` and `darkTheme` neutrals made for their own surfaces: `control`,
// which Checkbox, Radio and Switch draw their label and lines in (and a switch that is off its
// track), and `palette.default`, which text and icons in the neutral color are drawn in. A theme
// built on one of them that is the other scheme - a light theme on `darkTheme`, as the step
// `gild-ui-0.1.0` writes every light theme of `@soroush.tech/design-system` 2.x - takes both for
// the other scheme's surfaces, where 0.3 drew the three in its own `text.secondary`. The theme is
// the other scheme by its own `colorScheme` (a string, as the step `gild-ui-0.3.0` reads it for the
// skeleton), else by its own `text` or `background` taken from the other theme (`lightTheme.text`,
// as a value or spread). Where such a theme - a literal object given to `createTheme` or
// `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's engine entry, on
// `lightTheme` or `darkTheme` as `createTheme`'s first argument or a spread - does not set a group,
// the step writes its scheme's: `control: lightTheme.control`, a property no key of the theme can
// clash with, and `palette: { default: lightTheme.palette.default }` where the theme sets no
// `palette` (createTheme merges it into the base's), importing `lightTheme` when the file does not.
// What it cannot add cleanly - a theme with a spread of the app's own, which may set the group, a
// `palette` of its own with no `default`, a group `switch` that becomes its `control`, or a file
// whose code names `lightTheme` itself - is reported with the fix. A theme on another theme of the
// app (a `const` of its file, or a theme it imports from a file of the app by a relative path) whose
// own `colorScheme` literal is not the scheme that theme resolves to (baseScheme.ts) takes the neutrals
// of the other scheme too - a dark theme on a light one the step gave lightTheme's - and is reported
// with the groups it does not set, never edited.
import type { Identifier, Node, ObjectExpression, SpreadElement } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import {
  applyEdits,
  isSourceFile,
  lineAt,
  shiftLine,
  walk,
  type Edit,
} from '../gild-ui-0.1.0/source'
import { colorSchemeOf, propertyOf, trailingIndent, type Scheme } from '../gild-ui-0.3.0/skeleton'
import { BaseSchemes, type Module, type Resolved } from './baseScheme'
import type { BaseName } from './palette'
import { themeObjects } from './scales'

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

const CONTROL: Group = {
  name: 'control',
  write: (theme) => `control: ${theme}.control`,
  fix: (theme) =>
    `Checkbox, Radio and Switch draw their label and lines in control.color, and a switch that is off its track in control.track: give the theme control: ${theme}.control, or, to keep the look of 0.3, which drew them in text.secondary, { ...${theme}.control, color: <its text.secondary> }.`,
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

  private readonly bases: ReadonlyMap<string, BaseName>

  constructor(
    private readonly text: string,
    private readonly module: Module,
    private readonly schemes: BaseSchemes
  ) {
    this.bases = module.bases
  }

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
    walk(this.module.program, (node) => {
      if (node.type === 'Identifier' && node.name === name) isNamed = true
    })
    return isNamed
  }

  /** The local name of `name` in the file, imported by the step when the file does not import it; `undefined` when the name is taken. */
  private localOf(name: BaseName): string | undefined {
    for (const [local, base] of this.bases) if (base === name) return local
    if (this.imported.has(name)) return name
    if (this.isNamed(name)) return undefined
    const declaration = this.module.program.body.find(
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
    if (!propertyOf(theme, 'control')) {
      let reason: string | undefined
      if (propertyOf(theme, 'switch')) {
        reason = 'it sets the group switch, which becomes its control (SEL-001)'
      } else if (hidden) reason = fromSpread
      inherited.push({ group: CONTROL, offset: theme.start!, reason })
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
  visitTheme(theme: ObjectExpression, onBase: Node | undefined) {
    const spreads = theme.properties.filter((member) => member.type === 'SpreadElement')
    const spread = spreads.findLast((member) => this.gildOf(member.argument) !== undefined)
    const base = spread ? this.gildOf(spread.argument) : onBase && this.gildOf(onBase)
    if (base === undefined) {
      this.visitOnApp(theme, spreads, onBase ?? spreads.at(-1)?.argument)
      return
    }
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

  /**
   * A theme on a theme of the app, `base` (`createTheme`'s first argument, else the theme it spreads),
   * whose own `colorScheme` is not the scheme `base` resolves to: each group it does not set is reported.
   * None when `base` is not a name, cannot be followed, or a spread of its own may set the groups.
   */
  private visitOnApp(theme: ObjectExpression, spreads: SpreadElement[], base: Node | undefined) {
    if (base?.type !== 'Identifier') return
    if (spreads.some((spread) => spread.argument !== base)) return
    const scheme = colorSchemeOf(theme)
    if (scheme === undefined) return
    const resolved = this.schemes.ofName(this.module, base.name)
    if (resolved === undefined || resolved.scheme === scheme) return
    const target = THEME_OF[scheme]
    const missing: { group: Group; offset: number }[] = []
    // A group `switch` becomes its `control` (SEL-001).
    if (!propertyOf(theme, 'control') && !propertyOf(theme, 'switch')) {
      missing.push({ group: CONTROL, offset: theme.start! })
    }
    const palette = propertyOf(theme, 'palette')
    if (!palette || !this.setsDefault(palette.value, target)) {
      missing.push({ group: PALETTE_DEFAULT, offset: (palette ?? theme).start! })
    }
    for (const { group, offset } of missing) {
      this.found.push({ offset, detail: this.onAppDetail(base, resolved, scheme, group) })
    }
  }

  /** What a report of a theme on a theme of the app says: the two schemes, the group and its fix. */
  private onAppDetail(base: Identifier, resolved: Resolved, scheme: Scheme, group: Group) {
    const { name } = base
    return `This theme on ${name}, a theme of the app that is ${resolved.scheme} (${resolved.how}), is ${scheme} (its colorScheme is '${scheme}') and sets no ${group.name}, so it takes ${name}'s, made for ${resolved.scheme} surfaces; the step did not add it, as its base is a theme of the app. ${group.fix(THEME_OF[scheme])}`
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
function planFile(
  path: string,
  text: string,
  schemes: BaseSchemes
): { edits: Edit[]; reports: Change[] } {
  const none = { edits: [], reports: [] }
  if (!text.includes('@gild-ui/')) return none
  const module = schemes.module(path)
  if (!module) {
    if (!text.includes(CORE_THEME) || !/\b(?:lightTheme|darkTheme)\b/.test(text)) return none
    const message = `[PARSE] ${path} could not be read as source, so its themes on lightTheme or darkTheme were not looked at for the scheme they are: a light theme on darkTheme, or a dark one on lightTheme, sets the control and the palette.default of its own scheme by hand (control: lightTheme.control, palette: { ...its palette, default: lightTheme.palette.default }). The guide: ${GUIDE}`
    return { edits: [], reports: [{ kind: 'report', path, line: 1, code: 'PARSE', message }] }
  }
  const plan = new SchemePlan(text, module, schemes)
  walk(module.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const imported = module.themes.get(node.callee.name)
    if (imported === undefined) return
    const [first] = node.arguments
    const onBase = imported === 'createTheme' ? first : undefined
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
  const files = app.listFiles()
  const editOf = (path: string) =>
    changes.find(
      (change): change is Extract<Change, { kind: 'edit' }> =>
        change.kind === 'edit' && change.path === path
    )
  // A theme of the app another is built on is read as the step leaves it.
  const schemes = new BaseSchemes(
    new Set(files),
    (path) => editOf(path)?.after ?? app.readFile(path)
  )
  for (const path of files.filter(isSourceFile)) {
    const earlier = editOf(path)
    const text = earlier?.after ?? app.readFile(path)!
    const { edits, reports } = planFile(path, text, schemes)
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
