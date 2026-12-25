// Gild UI 0.4 types the steps of two scales of a theme as a length in one of a few units, which a phone
// reads: a step of `icon` in px or rem (`px(20)`, `rem(1.25)`, or the text `'20px'`, `'1.25rem'`), a
// number on a phone, so a style of the hybrid package takes the side of an icon as one; a step of
// `letterSpacings` in em or px (`em(0.05)`, `px(1)`, or the text `'0.05em'`, `'1px'`), which a phone
// reads against the font size of the text, or as a number. The step `gild-ui-0.3.0` wrote px and rem
// text with the helpers and left a length of another unit to the web; a length in another unit (`'1.5em'`
// in `icon`, `'0.1rem'` in `letterSpacings`), a value the browser computes (`calc()`, `var()`), a keyword
// (`'normal'`), a bare number and a step computed in the app no longer type-check, and only a person
// knows the length meant: each is reported, in an app's own themes, a literal object given to
// `createTheme` or `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's engine
// entry. So is a call of a unit helper of Gild UI in another unit (`rem(0.1)` in `letterSpacings`, `em(1)`
// in `icon`), by any local name.
import type {
  CallExpression,
  ImportDeclaration,
  Node,
  ObjectExpression,
  Statement,
} from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, nameOfKey, parseSource, walk } from '../gild-ui-0.1.0/source'

/** The code of the report items of `icon`. */
export const ICON_CODE = 'ICON-001'
/** The code of the report items of `letterSpacings`. */
export const LETTER_SPACING_CODE = 'LSP-001'

const CORE_THEME = '@gild-ui/core/theme'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')

/** A scale of the theme whose steps are lengths in a few units: what a step must be, and what to write instead. */
interface Scale {
  key: string
  code: string
  /** A length in one of the units, as text. */
  length: RegExp
  /** The units, in words. */
  units: string
  /** The unit helpers that write a length in the units. */
  helpers: readonly string[]
  fix: string
}

const SCALES: readonly Scale[] = [
  {
    key: 'icon',
    code: ICON_CODE,
    length: /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem)$/,
    units: 'px or rem',
    helpers: ['px', 'rem'],
    fix: `Gild UI 0.4 takes a step of \`icon\` in px or rem only, which a phone reads as a number: write the length meant with px() or rem() of ${CORE_THEME} (px(20), rem(1.25)).`,
  },
  {
    key: 'letterSpacings',
    code: LETTER_SPACING_CODE,
    length: /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:em|px)$/,
    units: 'em or px',
    helpers: ['em', 'px'],
    fix: `Gild UI 0.4 takes a step of \`letterSpacings\` in em or px only, which a phone reads against the size of the text, or as a number: write the length meant with em() or px() of ${CORE_THEME} (em(0.05), px(1)).`,
  },
]

/** The theme functions, by the module they come from. */
const THEME_FUNCTIONS: Record<string, readonly string[]> = {
  [CORE_THEME]: ['createTheme', 'defineThemes'],
  ...Object.fromEntries(
    ['@gild-ui/react', '@gild-ui/vue', '@gild-ui/react-native', '@gild-ui/react-hybrid'].map(
      (name) => [`${name}/engine`, ['defineTheme']]
    )
  ),
}

/** The unit helpers of Gild UI, by the module they come from: a call of one writes a length in its unit (`ms`, a time). */
const UNIT_HELPERS: Record<string, readonly string[]> = {
  [CORE_THEME]: ['em', 'px', 'rem'],
  ...Object.fromEntries(
    [
      '@gild-ui/react',
      '@gild-ui/react/css',
      '@gild-ui/vue',
      '@gild-ui/react-native',
      '@gild-ui/react-hybrid',
    ].map((name) => [name, ['ms', 'px', 'rem']])
  ),
}

/** The name a specifier imports, empty for a default or a namespace import. */
function importedName(specifier: ImportDeclaration['specifiers'][number]): string {
  if (specifier.type !== 'ImportSpecifier') return ''
  const name = specifier.imported
  return name.type === 'Identifier' ? name.name : name.value
}

/** What a file's imports bind: each theme function's and unit helper's local name, and every name imported from Gild UI. */
export function readImports(statements: readonly Statement[]) {
  const themes = new Map<string, string>()
  const units = new Map<string, string>()
  const gild = new Set<string>()
  for (const statement of statements) {
    if (statement.type !== 'ImportDeclaration') continue
    const { source, specifiers } = statement
    if (!source.value.startsWith('@gild-ui/')) continue
    for (const specifier of specifiers) {
      gild.add(specifier.local.name)
      const imported = importedName(specifier)
      if (THEME_FUNCTIONS[source.value]?.includes(imported)) {
        themes.set(specifier.local.name, imported)
      }
      if (UNIT_HELPERS[source.value]?.includes(imported)) {
        units.set(specifier.local.name, imported)
      }
    }
  }
  return { themes, units, gild }
}

/** The themes a call of a theme function is given as literal objects: its arguments, `defineThemes`' entries. */
export function themeObjects(call: CallExpression, imported: string): ObjectExpression[] {
  const [first] = call.arguments
  let themes: readonly Node[] = call.arguments
  if (imported === 'defineThemes') {
    themes =
      first?.type === 'ObjectExpression'
        ? first.properties.flatMap((member) =>
            member.type === 'ObjectProperty' ? [member.value] : []
          )
        : []
  }
  return themes.filter((theme) => theme.type === 'ObjectExpression')
}

/** Reads the steps of the scales of each theme of one file. */
class ScalePlan {
  readonly found: { offset: number; scale: Scale; detail: string }[] = []

  constructor(
    private readonly text: string,
    private readonly gild: ReadonlySet<string>,
    private readonly units: ReadonlyMap<string, string>
  ) {}

  /** Whether `node` is a value of Gild UI: a call of a name it imports (`px(20)`), or a member of one (`lightTheme.icon`). */
  private isGild(node: Node): boolean {
    let root: Node = node.type === 'CallExpression' ? node.callee : node
    while (root.type === 'MemberExpression') root = root.object
    return root.type === 'Identifier' && this.gild.has(root.name)
  }

  /** The text of a string or a template with no expression, else `undefined`. */
  private static textOf(node: Node): string | undefined {
    if (node.type === 'StringLiteral') return node.value
    if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
      return node.quasis[0].value.raw
    }
    return undefined
  }

  /** The unit of a call of a unit helper of Gild UI (`rem` of `rem(0.1)`), else `undefined`. */
  private unitOf(node: Node): string | undefined {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return undefined
    return this.units.get(node.callee.name)
  }

  /** One step: a length in the scale's units, or a value of Gild UI that is no helper of another unit, else reported. */
  private visitStep(node: Node, scale: Scale) {
    const text = ScalePlan.textOf(node)
    const unit = this.unitOf(node)
    const isTaken =
      text === undefined
        ? this.isGild(node) && (unit === undefined || scale.helpers.includes(unit))
        : scale.length.test(text.trim())
    if (isTaken) return
    const written = this.text.slice(node.start!, node.end!)
    this.found.push({
      offset: node.start!,
      scale,
      detail: `\`${written}\` in \`${scale.key}\` is not a length in ${scale.units}.`,
    })
  }

  /** A theme written as a literal object: the steps of its scales. */
  visitTheme(theme: ObjectExpression) {
    for (const member of theme.properties) {
      if (member.type !== 'ObjectProperty') continue
      const name = nameOfKey(member.key)
      const scale = SCALES.find(({ key }) => key === name)
      if (!scale) continue
      const steps = member.value
      if (steps.type !== 'ObjectExpression') {
        this.visitStep(steps, scale)
        continue
      }
      for (const step of steps.properties) {
        if (step.type === 'ObjectProperty') this.visitStep(step.value, scale)
        else if (step.type === 'SpreadElement') this.visitStep(step.argument, scale)
      }
    }
  }

  /** A call of a theme function: each theme it is given as a literal object. */
  visitThemeCall(call: CallExpression, imported: string) {
    for (const theme of themeObjects(call, imported)) this.visitTheme(theme)
  }
}

/** The reports of one source file. */
function planFile(path: string, text: string): Change[] {
  if (!text.includes('@gild-ui/')) return []
  const named = SCALES.filter(({ key }) => new RegExp(String.raw`\b${key}\b`).test(text))
  if (named.length === 0) return []
  const ast = parseSource(path, text)
  if (!ast) {
    const steps = named.map(({ key, units }) => `the steps of \`${key}\` in ${units}`).join(' and ')
    const message = `[PARSE] ${path} could not be read as source, so the scales of its themes were not looked at: write ${steps}, with the helpers of ${CORE_THEME}, by hand. The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const { themes, units, gild } = readImports(ast.program.body)
  const plan = new ScalePlan(text, gild, units)
  walk(ast.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const imported = themes.get(node.callee.name)
    if (imported !== undefined) plan.visitThemeCall(node, imported)
  })
  plan.found.sort((a, b) => a.offset - b.offset)
  return plan.found.map(({ offset, scale, detail }) => ({
    kind: 'report',
    path,
    line: lineAt(text, offset),
    code: scale.code,
    message: `[${scale.code}] ${detail} ${scale.fix} The guide: ${GUIDE}`,
  }))
}

/** The steps of the `icon` and the `letterSpacings` of the app's themes that are not a length in their units. */
export function planScales(app: MigrationApp): Change[] {
  return app
    .listFiles()
    .filter(isSourceFile)
    .flatMap((path) => planFile(path, app.readFile(path)!))
}
