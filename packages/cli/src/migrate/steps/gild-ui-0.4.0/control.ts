// Gild UI 0.4 replaced the theme group `switch` (`{ thumb }`) with `control` (`{ track, thumb, paper }`),
// one group for Checkbox, Radio and Switch, which draw from it off or unchecked and from the palette on
// or checked, and for the form inputs: `track` is the track of a switch that is off, the line of an
// unchecked checkbox and radio and the unfilled track of a RangeInput, LinearProgress and CircularProgress, `thumb` the thumb of a switch that is off, `paper` the background of the
// form inputs. A theme built on `lightTheme`
// or `darkTheme` only renames the group, but one built on `baseTheme` must set `track` and `paper` too,
// which only a person can choose, and a read of `.switch.thumb` is not always a theme's: so the step
// edits nothing, and reports each place - the group `switch` of a literal theme given to `createTheme`
// or `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's engine entry; a read
// of `.switch.thumb`; and the type `ThemeSwitch` of `@gild-ui/core/theme`, imported or augmented.
import type { Node } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, nameOfKey, parseSource, walk } from '../gild-ui-0.1.0/source'
import { readImports, themeObjects } from './scales'

/** The code of the report items. */
export const CONTROL_CODE = 'SEL-001'

const CORE_THEME = '@gild-ui/core/theme'
const OLD_TYPE = 'ThemeSwitch'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const FIX =
  'Gild UI 0.4 replaced the theme group `switch` with `control` (`{ track, thumb, paper }`), one group for Checkbox, Radio and Switch when they are off or unchecked, whatever their color (on or checked, they are drawn in their palette color), and for the form inputs: rename it - `thumb` keeps its name, `theme.switch.thumb` is `theme.control.thumb` and the type `ThemeSwitch` is `ThemeControl` - and in a theme built on baseTheme add `track`, the track of a switch that is off, the line of an unchecked checkbox and radio and the unfilled track of a RangeInput, LinearProgress and CircularProgress: a color that stands out at 3:1 from every surface of the theme, with `thumb` at 3:1 on it, as the #707070 of lightTheme and darkTheme is; and `paper`, the background of the form inputs, as their `background.paper` is.'

/** A place to report: where it starts in the file, and what is there. */
interface Place {
  offset: number
  how: string
}

/** Whether `node` is `ThemeSwitch` declared inside `declare module '@gild-ui/core/theme'`. */
const isAugmented = (node: Node, ancestors: readonly Node[]) =>
  node.type === 'TSInterfaceDeclaration' &&
  node.id.name === OLD_TYPE &&
  ancestors.some(
    (ancestor) =>
      ancestor.type === 'TSModuleDeclaration' &&
      ancestor.id.type === 'StringLiteral' &&
      ancestor.id.value === CORE_THEME
  )

/** Whether `node` reads `.switch.thumb`. */
const isThumbRead = (node: Node) =>
  node.type === 'MemberExpression' &&
  node.property.type === 'Identifier' &&
  node.property.name === 'thumb' &&
  node.object.type === 'MemberExpression' &&
  node.object.property.type === 'Identifier' &&
  node.object.property.name === 'switch'

/** The places of one parsed file. */
function readPlaces(body: Parameters<typeof readImports>[0], program: Node): Place[] {
  const { themes } = readImports(body)
  const places: Place[] = []
  for (const statement of body) {
    if (statement.type !== 'ImportDeclaration' || statement.source.value !== CORE_THEME) continue
    for (const specifier of statement.specifiers) {
      if (specifier.type === 'ImportSpecifier' && nameOfKey(specifier.imported) === OLD_TYPE) {
        places.push({ offset: specifier.start!, how: `\`${OLD_TYPE}\` is imported here.` })
      }
    }
  }
  walk(program, (node, ancestors) => {
    if (isAugmented(node, ancestors)) {
      places.push({ offset: node.start!, how: `\`${OLD_TYPE}\` is augmented here.` })
    } else if (isThumbRead(node)) {
      places.push({ offset: node.start!, how: '`switch.thumb` of a theme is read here.' })
    } else {
      places.push(...switchGroupsSetBy(node, themes))
    }
  })
  return places
}

/** The places where a call of a theme function of `@gild-ui/core/theme` sets the group `switch`. */
function switchGroupsSetBy(node: Node, themes: ReturnType<typeof readImports>['themes']): Place[] {
  if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return []
  const imported = themes.get(node.callee.name)
  if (imported === undefined) return []
  return themeObjects(node, imported).flatMap((theme) =>
    theme.properties
      .filter((member) => member.type === 'ObjectProperty' && nameOfKey(member.key) === 'switch')
      .map((member) => ({ offset: member.start!, how: 'A theme sets the group `switch` here.' }))
  )
}

/** The report items of one source file. */
export function reportControl(path: string, text: string): Change[] {
  if (!isSourceFile(path) || !text.includes('@gild-ui/')) return []
  if (!/\bswitch\b|\bThemeSwitch\b/.test(text)) return []
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so its themes were not looked at for the group \`switch\`: find them by hand. ${FIX} The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  return readPlaces(ast.program.body, ast.program)
    .toSorted((a, b) => a.offset - b.offset)
    .map(({ offset, how }) => ({
      kind: 'report',
      path,
      line: lineAt(text, offset),
      code: CONTROL_CODE,
      message: `[${CONTROL_CODE}] ${how} ${FIX} The guide: ${GUIDE}`,
    }))
}

/** Each place of the app's source files that sets or reads the theme group `switch`, reported. */
export const planControl = (app: MigrationApp): Change[] =>
  app.listFiles().flatMap((path) => reportControl(path, app.readFile(path)!))
