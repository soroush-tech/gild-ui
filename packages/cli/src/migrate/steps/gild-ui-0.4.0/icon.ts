// Gild UI 0.4 types a step of a theme's `icon` as a length in px or rem: `px(20)`, `rem(1.25)`, or the
// text `'20px'`, `'1.25rem'`, which a phone reads as a number, so a style of the hybrid package takes the
// side of an icon as one. The step `gild-ui-0.3.0` wrote such text with the helpers and left a length of
// another unit to the web; that length (`'1.5em'`, `'2vw'`), a value the browser computes (`calc()`,
// `var()`), a bare number and a step computed in the app no longer type-check, and only a person knows
// the length meant: each is reported, in an app's own themes, a literal object given to `createTheme` or
// `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's engine entry.
import type { CallExpression, Node, ObjectExpression, Statement } from '@babel/types'
import type { Change, MigrationApp } from '../../step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, nameOfKey, parseSource, walk } from '../gild-ui-0.1.0/source'

/** The code of the report items. */
export const ICON_CODE = 'ICON-001'

const CORE_THEME = '@gild-ui/core/theme'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const FIX = `Gild UI 0.4 takes a step of \`icon\` in px or rem only, which a phone reads as a number: write the length meant with px() or rem() of ${CORE_THEME} (px(20), rem(1.25)).`

/** The theme functions, by the module they come from. */
const THEME_FUNCTIONS: Record<string, readonly string[]> = {
  [CORE_THEME]: ['createTheme', 'defineThemes'],
  ...Object.fromEntries(
    ['@gild-ui/react', '@gild-ui/vue', '@gild-ui/react-native', '@gild-ui/react-hybrid'].map(
      (name) => [`${name}/engine`, ['defineTheme']]
    )
  ),
}

/** A length in px or rem, as text. */
const LENGTH = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem)$/

/** What a file's imports bind: each theme function's local name, and every name imported from Gild UI. */
function readImports(statements: readonly Statement[]) {
  const themes = new Map<string, string>()
  const gild = new Set<string>()
  for (const statement of statements) {
    if (statement.type !== 'ImportDeclaration') continue
    const { source, specifiers } = statement
    if (!source.value.startsWith('@gild-ui/')) continue
    for (const specifier of specifiers) {
      gild.add(specifier.local.name)
      let imported = ''
      if (specifier.type === 'ImportSpecifier') {
        const name = specifier.imported
        imported = name.type === 'Identifier' ? name.name : name.value
      }
      if (THEME_FUNCTIONS[source.value]?.includes(imported)) {
        themes.set(specifier.local.name, imported)
      }
    }
  }
  return { themes, gild }
}

/** Reads the `icon` of each theme of one file. */
class IconPlan {
  readonly found: { offset: number; detail: string }[] = []

  constructor(
    private readonly text: string,
    private readonly gild: ReadonlySet<string>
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

  /** One step: a length in px or rem, or a value of Gild UI, else reported. */
  private visitStep(node: Node) {
    const text = IconPlan.textOf(node)
    if (text === undefined ? this.isGild(node) : LENGTH.test(text.trim())) return
    const written = this.text.slice(node.start!, node.end!)
    this.found.push({
      offset: node.start!,
      detail: `\`${written}\` in \`icon\` is not a length in px or rem.`,
    })
  }

  /** A theme written as a literal object: the steps of its `icon`. */
  visitTheme(theme: ObjectExpression) {
    for (const member of theme.properties) {
      if (member.type !== 'ObjectProperty' || nameOfKey(member.key) !== 'icon') continue
      const icon = member.value
      if (icon.type !== 'ObjectExpression') {
        this.visitStep(icon)
        continue
      }
      for (const step of icon.properties) {
        if (step.type === 'ObjectProperty') this.visitStep(step.value)
        else if (step.type === 'SpreadElement') this.visitStep(step.argument)
      }
    }
  }

  /** A call of a theme function: each theme it is given as a literal object. */
  visitThemeCall(call: CallExpression, imported: string) {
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
    for (const theme of themes) if (theme.type === 'ObjectExpression') this.visitTheme(theme)
  }
}

/** The reports of one source file. */
function planFile(path: string, text: string): Change[] {
  if (!text.includes('@gild-ui/') || !/\bicon\b/.test(text)) return []
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so the icon sizes of its themes were not looked at: write each in px or rem, with px() or rem() of ${CORE_THEME}, by hand. The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const { themes, gild } = readImports(ast.program.body)
  const plan = new IconPlan(text, gild)
  walk(ast.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const imported = themes.get(node.callee.name)
    if (imported !== undefined) plan.visitThemeCall(node, imported)
  })
  plan.found.sort((a, b) => a.offset - b.offset)
  return plan.found.map(({ offset, detail }) => ({
    kind: 'report',
    path,
    line: lineAt(text, offset),
    code: ICON_CODE,
    message: `[${ICON_CODE}] ${detail} ${FIX} The guide: ${GUIDE}`,
  }))
}

/** The steps of the `icon` of the app's themes that are not a length in px or rem. */
export function planIcon(app: MigrationApp): Change[] {
  return app
    .listFiles()
    .filter(isSourceFile)
    .flatMap((path) => planFile(path, app.readFile(path)!))
}
