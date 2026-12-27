// Two groups of a theme changed in Gild UI 0.4. `defaults.neutralColor` is gone: Checkbox, Radio,
// Switch, ToggleButton and ToggleButtonGroup are `'default'` unless given a `color`, and a theme sets
// another with `components.<Name>.defaultProps.color`. And `control`, the group the selection controls
// draw from off or unchecked, lost `color` and took `paper`, the background of every form input, which
// a theme on `baseTheme` sets itself (`lightTheme` and `darkTheme` carry their own). In a literal theme
// given to `createTheme` or `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a
// platform's engine entry, the step:
// - moves `defaults.neutralColor` to the `defaultProps.color` of the five, writing `components` where
//   the theme has none, or their entries into its own literal `components` where it names none of
//   them; else it reports the snippet to merge by hand (NEUTRAL-001);
// - takes `color` out of the theme's own `control`, which nothing reads;
// - writes `paper` into the `control` of a theme on `baseTheme` that has none, as the theme's own
//   `background.paper`, when the theme writes one in its own literal `background`; else it reports
//   the key to add (PAPER-001). A `control` with a spread may take `paper` from it, and stays.
import type { Node, ObjectExpression, ObjectProperty } from '@babel/types'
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
import { propertyOf, trailingIndent } from '../gild-ui-0.3.0/skeleton'
import { readImports, themeObjects } from './scales'

/** The code of a `defaults.neutralColor` the step cannot move. */
export const NEUTRAL_CODE = 'NEUTRAL-001'

/** The code of a `control` on `baseTheme` with no `paper` the step can write. */
export const PAPER_CODE = 'PAPER-001'

const CORE_THEME = '@gild-ui/core/theme'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')

/** The components that read `defaults.neutralColor` in 0.3. */
export const NEUTRAL_READERS = [
  'Checkbox',
  'Radio',
  'Switch',
  'ToggleButton',
  'ToggleButtonGroup',
] as const

/** The entries of `components` that give the five `color` as their default. */
const entriesOf = (color: string) =>
  NEUTRAL_READERS.map((name) => `${name}: { defaultProps: { color: ${color} } }`)

/** The local name of `baseTheme` of `@gild-ui/core/theme` in a file, if it imports it. */
function baseThemeOf(statements: readonly Node[]): string | undefined {
  for (const statement of statements) {
    if (statement.type !== 'ImportDeclaration' || statement.source.value !== CORE_THEME) continue
    for (const specifier of statement.specifiers) {
      if (specifier.type !== 'ImportSpecifier') continue
      const { imported } = specifier
      const name = imported.type === 'Identifier' ? imported.name : imported.value
      if (name === 'baseTheme') return specifier.local.name
    }
  }
  return undefined
}

/** The edits and reports of one file's themes. */
class GroupsPlan {
  readonly edits: Edit[] = []
  readonly found: { offset: number; code: string; detail: string }[] = []
  private readonly eol: string

  constructor(private readonly text: string) {
    this.eol = text.includes('\r\n') ? '\r\n' : '\n'
  }

  /** The source text of a node. */
  private slice(node: Node): string {
    return this.text.slice(node.start!, node.end!)
  }

  /** What separates the properties of an object: a line and its indent where its keys are on lines, else a space. */
  private separatorOf(object: ObjectExpression): string {
    // Called on an object with a property: a theme with its defaults, a control with what it keeps.
    const first = object.properties[0]!
    if (!this.text.slice(object.start!, first.start!).includes('\n')) return ' '
    return `${this.eol}${trailingIndent(this.text.slice(0, first.start!))}`
  }

  /** The edit that takes `member` out of `object`, with the comma and the space that go with it. */
  private remove(object: ObjectExpression, member: ObjectProperty): Edit {
    const index = object.properties.indexOf(member)
    const next = object.properties[index + 1]
    if (next) return { start: member.start!, end: next.start!, text: '' }
    const previous = object.properties[index - 1]
    if (previous) return { start: previous.end!, end: member.end!, text: '' }
    return { start: member.start!, end: member.end!, text: '' }
  }

  /** The edit that writes `properties` first in `object`. */
  private insertFirst(object: ObjectExpression, properties: string[]): Edit {
    const [first] = object.properties
    if (!first) {
      return { start: object.start! + 1, end: object.end! - 1, text: ` ${properties.join(', ')} ` }
    }
    const separator = this.separatorOf(object)
    const joint = `,${separator}`
    return { start: first.start!, end: first.start!, text: `${properties.join(joint)}${joint}` }
  }

  /** The edit that takes `neutralColor` out of `defaults`, and `defaults` out of the theme when it held nothing else. */
  private removeNeutral(
    theme: ObjectExpression,
    defaults: ObjectProperty,
    own: ObjectExpression,
    neutral: ObjectProperty
  ) {
    return own.properties.length === 1 ? this.remove(theme, defaults) : this.remove(own, neutral)
  }

  /** `defaults.neutralColor` of a theme, moved to the `defaultProps.color` of the five, or reported. */
  private visitNeutral(theme: ObjectExpression) {
    const defaults = propertyOf(theme, 'defaults')
    const settings = defaults?.value
    if (!defaults || settings?.type !== 'ObjectExpression') return
    const neutral = propertyOf(settings, 'neutralColor')
    if (!neutral) return
    const color = this.slice(neutral.value)
    const components = propertyOf(theme, 'components')
    const entries = entriesOf(color)
    if (!components) {
      const separator = this.separatorOf(theme)
      const indent = `${separator}  `
      const glue = `,${indent}`
      const object =
        separator === ' '
          ? `{ ${entries.join(', ')} }`
          : `{${indent}${entries.join(glue)},${separator}}`
      const written = `components: ${object}`
      // A theme that held only `defaults: { neutralColor }` holds the components in its place.
      if (theme.properties.length === 1 && settings.properties.length === 1) {
        this.edits.push({ start: defaults.start!, end: defaults.end!, text: written })
        return
      }
      this.edits.push(
        this.removeNeutral(theme, defaults, settings, neutral),
        this.insertFirst(theme, [written])
      )
      return
    }
    const own = components.value
    if (
      own.type === 'ObjectExpression' &&
      own.properties.every(
        (member) =>
          member.type === 'ObjectProperty' &&
          !NEUTRAL_READERS.some((name) => propertyOf(own, name) === member)
      )
    ) {
      this.edits.push(
        this.removeNeutral(theme, defaults, settings, neutral),
        this.insertFirst(own, entries)
      )
      return
    }
    const detail = `This theme sets defaults.neutralColor, which Gild UI 0.4 took out: Checkbox, Radio, Switch, ToggleButton and ToggleButtonGroup are 'default' unless given a color. Its components may set the five already, so the step did not move it: give them the color by hand, merging into what the theme has - components: { ${entries.join(', ')} } - and take neutralColor out of defaults.`
    this.found.push({ offset: neutral.start!, code: NEUTRAL_CODE, detail })
  }

  /** The theme's own `control`: its `color` taken out, and on `baseTheme` its `paper` written, or reported. */
  private visitControl(theme: ObjectExpression, isOnBase: boolean) {
    const control = propertyOf(theme, 'control')
    if (control?.value.type !== 'ObjectExpression') return
    const group = control.value
    const color = propertyOf(group, 'color')
    const kept = group.properties.filter((member) => member !== color)
    const needsPaper =
      isOnBase &&
      !propertyOf(group, 'paper') &&
      group.properties.every((member) => member.type !== 'SpreadElement')
    let paper: string | undefined
    if (needsPaper) {
      const background = propertyOf(theme, 'background')
      const own =
        background?.value.type === 'ObjectExpression'
          ? propertyOf(background.value, 'paper')
          : undefined
      if (own) paper = `paper: ${this.slice(own.value)}`
      else {
        const detail = `This theme on baseTheme sets a control group with no paper, the background of every form input in Gild UI 0.4, which a theme on baseTheme sets itself; the step finds no background.paper of the theme's own to give it: add paper to control by hand, the theme's paper as a rule.`
        this.found.push({ offset: control.start!, code: PAPER_CODE, detail })
      }
    }
    if (color && paper && kept.length === 0) {
      this.edits.push({ start: color.start!, end: color.end!, text: paper })
      return
    }
    if (color) this.edits.push(this.remove(group, color))
    if (!paper) return
    const last = kept.at(-1)
    if (!last) {
      this.edits.push({ start: group.start! + 1, end: group.end! - 1, text: ` ${paper} ` })
      return
    }
    this.edits.push({
      start: last.end!,
      end: last.end!,
      text: `,${this.separatorOf(group)}${paper}`,
    })
  }

  /** A theme written as a literal object; `isOnBase` when it is `createTheme(baseTheme, theme)`. */
  visitTheme(theme: ObjectExpression, isOnBase: boolean) {
    this.visitNeutral(theme)
    this.visitControl(theme, isOnBase)
  }
}

/** The edits and reports of one source file, on the lines of the edited text. */
export function planGroupsOfFile(path: string, text: string): { edits: Edit[]; reports: Change[] } {
  const none = { edits: [], reports: [] }
  if (!isSourceFile(path) || !text.includes('@gild-ui/')) return none
  if (!/\bneutralColor\b|\bcontrol\b/.test(text)) return none
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so its themes were not looked at for defaults.neutralColor and the group control: move neutralColor to the defaultProps.color of Checkbox, Radio, Switch, ToggleButton and ToggleButtonGroup in components, take color out of control, and give a theme on baseTheme a control.paper, by hand. The guide: ${GUIDE}`
    return { edits: [], reports: [{ kind: 'report', path, line: 1, code: 'PARSE', message }] }
  }
  const { body } = ast.program
  const { themes } = readImports(body)
  const base = baseThemeOf(body)
  const plan = new GroupsPlan(text)
  walk(ast.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const imported = themes.get(node.callee.name)
    if (imported === undefined) return
    const [first] = node.arguments
    const isOnBase =
      imported === 'createTheme' &&
      base !== undefined &&
      first?.type === 'Identifier' &&
      first.name === base
    for (const theme of themeObjects(node, imported)) {
      // On baseTheme the first argument is a name, so every literal theme is the one it builds.
      plan.visitTheme(theme, isOnBase)
    }
  })
  const reports = plan.found
    .toSorted((a, b) => a.offset - b.offset)
    .map(({ offset, code, detail }): Change => ({
      kind: 'report',
      path,
      line: shiftLine(text, plan.edits, lineAt(text, offset)),
      code,
      message: `[${code}] ${detail} The guide: ${GUIDE}`,
    }))
  return { edits: plan.edits, reports }
}

/**
 * `defaults.neutralColor` and the group `control` of the app's themes, over the files as the step
 * leaves them (`changes`): an edit of a file edited already replaces that one, and the reports of the
 * step in a file it edits move to the lines of the edited text.
 */
export function planThemeGroups(app: MigrationApp, changes: Change[]): Change[] {
  const planned: Change[] = []
  for (const path of app.listFiles().filter(isSourceFile)) {
    const earlier = changes.find(
      (change): change is Extract<Change, { kind: 'edit' }> =>
        change.kind === 'edit' && change.path === path
    )
    const text = earlier?.after ?? app.readFile(path)!
    const { edits, reports } = planGroupsOfFile(path, text)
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
