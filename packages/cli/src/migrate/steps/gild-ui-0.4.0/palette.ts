// Gild UI 0.4 made `palette.default` a color that reads as text: a component whose color is 'default' (given,
// or the theme's `defaults.color`) - an outlined or a text Button, a MenuItem, the value of a field, a
// selected Tab, and a checked Checkbox, Radio or Switch, `default` unless given a color - draws its text and icons in it. `lightTheme` and `darkTheme` hold 4.5:1 on every surface, but a theme that sets its
// own `palette.default` keeps it, and the surface tone of 0.3 (`#C4C4C4` on a light page) reads at under
// 2:1. The step measures the `palette.default.main` a literal theme writes - in a literal
// theme given to `createTheme` or `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a
// platform's engine entry - on the theme's `background.default` and `background.paper`: the theme's own
// where it writes them as hex colors, else those of `lightTheme` or `darkTheme` it is built on. It reports
// one under 4.5:1, and one it cannot measure - a `main` that is no hex color (a variable, a call), or
// surfaces it cannot know; only a person picks a color, so it edits nothing.
import type {
  CallExpression,
  Node,
  ObjectExpression,
  ObjectProperty,
  Statement,
} from '@babel/types'
import { contrastRatio } from '@gild-ui/core/utils'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, nameOfKey, parseSource, walk } from '../gild-ui-0.1.0/source'
import { readImports, themeObjects } from './scales'
import { valueImports } from './tab'

/** The code of the report items. */
export const PALETTE_CODE = 'PAL-001'

/** The contrast text needs on its surface (WCAG 1.4.3). */
const TEXT_CONTRAST = 4.5

/** `background.default` and `background.paper` of the themes of Gild UI, which a theme built on one takes where it sets none. */
export const BASE_SURFACES = {
  lightTheme: { default: '#EEEEEE', paper: '#FFFFFF' },
  darkTheme: { default: '#262626', paper: '#131313' },
} as const
export type BaseName = keyof typeof BASE_SURFACES
type Surface = keyof (typeof BASE_SURFACES)[BaseName]
const SURFACES: readonly Surface[] = ['default', 'paper']

const CORE_THEME = '@gild-ui/core/theme'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const FIX =
  "Gild UI 0.4 draws text and icons in palette.default where a component's color is 'default' (given, or the theme's defaults.color): an outlined or a text Button, a MenuItem, the value of a field, a selected Tab, and a checked Checkbox, Radio or Switch, which is `default` unless given a color. So it must read as text, at 4.5:1 on the surfaces of the theme: give it a neutral darker than them in a light theme and lighter in a dark one, with a `contrastText` that reads at 4.5:1 on its `main`, `light` and `dark` (lightTheme takes #545454 and #F2F2F2, darkTheme #B8B8B8 and #1A1A1A)."

/** The value of the property `name` an object literal writes by name; the last, as it wins. */
const valueOf = (object: ObjectExpression, name: string): Node | undefined =>
  object.properties.findLast(
    (member): member is ObjectProperty =>
      member.type === 'ObjectProperty' && !member.computed && nameOfKey(member.key) === name
  )?.value

/** A string of a hex color, as `#RRGGBB` or `#RRGGBBAA` with its short forms spelled out; else `undefined`. */
function hexOf(node: Node | undefined): string | undefined {
  if (node?.type !== 'StringLiteral') return undefined
  const digits = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.exec(node.value.trim())?.[1]
  if (digits === undefined) return undefined
  return `#${digits.length > 4 ? digits : [...digits].map((digit) => digit + digit).join('')}`
}

/** The local names of `lightTheme` and `darkTheme` of `@gild-ui/core/theme`, each with its name there. */
export function readBases(statements: readonly Statement[]): Map<string, BaseName> {
  const bases = new Map<string, BaseName>()
  for (const { module, imported, local } of statements.flatMap(valueImports)) {
    if (module === CORE_THEME && (imported === 'lightTheme' || imported === 'darkTheme')) {
      bases.set(local, imported)
    }
  }
  return bases
}

/** A surface of a theme: its color, `undefined` when it is a value of the app's own, and the theme of Gild UI it is taken from. */
interface Measured {
  surface: Surface
  color: string | undefined
  base?: BaseName
}

/** Measures the `palette.default.main` of the literal themes of one file. */
class PalettePlan {
  readonly found: { offset: number; detail: string }[] = []

  constructor(
    private readonly text: string,
    private readonly bases: ReadonlyMap<string, BaseName>
  ) {}

  /** The theme of Gild UI `node` reads the background of: `lightTheme.background`, else `undefined`. */
  private baseOfBackground(node: Node): BaseName | undefined {
    if (node.type !== 'MemberExpression' || node.object.type !== 'Identifier') return undefined
    const isBackground = node.property.type === 'Identifier' && node.property.name === 'background'
    return isBackground ? this.bases.get(node.object.name) : undefined
  }

  /** `background.default` and `background.paper` of a theme built on `base`: its own, else its base's. */
  private surfacesOf(theme: ObjectExpression, base: BaseName | undefined): Measured[] {
    const background = valueOf(theme, 'background')
    let own: ObjectExpression | undefined
    let from = base
    if (background?.type === 'ObjectExpression') {
      own = background
      for (const member of background.properties) {
        if (member.type === 'SpreadElement') from = this.baseOfBackground(member.argument) ?? from
      }
    } else if (background !== undefined) {
      from = this.baseOfBackground(background)
    }
    return SURFACES.map((surface) => {
      const value = own && valueOf(own, surface)
      if (value !== undefined) {
        // A surface is painted opaque: one with an alpha is not measured.
        const color = hexOf(value)
        return { surface, color: color?.length === 7 ? color : undefined }
      }
      return { surface, color: from && BASE_SURFACES[from][surface], base: from }
    })
  }

  /** A theme written as a literal object, built on `base`: its `palette.default.main`, if it writes one. */
  visitTheme(theme: ObjectExpression, base: BaseName | undefined) {
    const palette = valueOf(theme, 'palette')
    const neutral = palette?.type === 'ObjectExpression' ? valueOf(palette, 'default') : undefined
    const main = neutral?.type === 'ObjectExpression' ? valueOf(neutral, 'main') : undefined
    if (main === undefined) return
    const written = `\`palette.default.main\` is ${this.text.slice(main.start!, main.end!)}`
    const color = hexOf(main)
    if (color === undefined) {
      // A value of the app's own - a variable, a call - is no color to measure.
      const detail = `${written}, which could not be measured: it is no hex color. Check by hand that it reads at 4.5:1 on background.default and background.paper.`
      this.found.push({ offset: main.start!, detail })
      return
    }
    const surfaces = this.surfacesOf(theme, base)
    const low = surfaces.flatMap(({ surface, color: on, base: whose }) => {
      if (on === undefined) return []
      const ratio = contrastRatio(color, on)
      if (ratio >= TEXT_CONTRAST) return []
      // Rounded down, so a ratio just under 4.5 never reads as 4.5.
      const shown = (Math.floor(ratio * 10) / 10).toFixed(1)
      const owner = whose ? `, of ${whose}` : ''
      return [`${shown}:1 on background.${surface} (${on}${owner})`]
    })
    const unknown = surfaces.flatMap(({ surface, color: on }) =>
      on === undefined ? [`background.${surface}`] : []
    )
    let detail: string
    if (low.length > 0) {
      detail = `${written}, which reads at ${low.join(' and ')}, under the 4.5:1 text needs.`
    } else if (unknown.length > 0) {
      detail = `${written}, which could not be measured on ${unknown.join(' and ')}: no hex color of this theme, or of the lightTheme or darkTheme it is built on. Check by hand that it reads at 4.5:1 there.`
    } else {
      return
    }
    this.found.push({ offset: main.start!, detail })
  }

  /** A call of a theme function: each theme it is given as a literal object, and the base `createTheme` builds it on. */
  visitThemeCall(call: CallExpression, imported: string) {
    const [first] = call.arguments
    const base =
      imported === 'createTheme' && first?.type === 'Identifier'
        ? this.bases.get(first.name)
        : undefined
    for (const theme of themeObjects(call, imported)) {
      this.visitTheme(theme, theme === first ? undefined : base)
    }
  }
}

/** The report items of one source file: each theme's `palette.default.main` that does not read as text. */
export function reportPalette(path: string, text: string): Change[] {
  if (!isSourceFile(path) || !text.includes('@gild-ui/') || !/\bpalette\b/.test(text)) return []
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so the palette.default of its themes was not measured: check by hand that it reads at 4.5:1 on the surfaces of each theme. ${FIX} The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const { themes } = readImports(ast.program.body)
  const plan = new PalettePlan(text, readBases(ast.program.body))
  walk(ast.program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return
    const imported = themes.get(node.callee.name)
    if (imported !== undefined) plan.visitThemeCall(node, imported)
  })
  return plan.found
    .toSorted((a, b) => a.offset - b.offset)
    .map(({ offset, detail }) => ({
      kind: 'report',
      path,
      line: lineAt(text, offset),
      code: PALETTE_CODE,
      message: `[${PALETTE_CODE}] ${detail} ${FIX} The guide: ${GUIDE}`,
    }))
}

/** Each literal theme of the app whose own `palette.default.main` does not read as text on its surfaces, reported. */
export const planPalette = (app: MigrationApp): Change[] =>
  app.listFiles().flatMap((path) => reportPalette(path, app.readFile(path)!))
