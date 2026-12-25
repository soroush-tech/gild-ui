// Gild UI 0.4 made `palette.default` a color that reads as text, and `color="default"` draws from it as
// any palette color does: on Checkbox, Radio and Switch too, which 0.3 drew in the theme's
// `text.secondary`. Whether the app wants the new grey or the look of 0.3 only a person knows, so the step
// edits nothing and reports each `Checkbox`, `Radio` or `Switch` of a platform package (its root or the
// control's own entry, by any local name) given `color="default"`: the attribute of an element, and of a
// tag of a Vue template (`color="default"`, `:color="'default'"`).
import type { File, JSXOpeningElement } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, walk } from '../gild-ui-0.1.0/source'
import { kebab, type Place, readComponentFile, type ScriptRead, valueImports } from './tab'

/** The code of the report items. */
export const DEFAULT_COLOR_CODE = 'CTRL-001'

const CONTROLS = new Set<string | undefined>(['Checkbox', 'Radio', 'Switch'])
const PACKAGES = [
  '@gild-ui/react',
  '@gild-ui/react-native',
  '@gild-ui/react-hybrid',
  '@gild-ui/vue',
]
/** The modules an app imports a control from: each package's root and each control's own entry. */
const MODULES = new Set(
  PACKAGES.flatMap((name) => [name, ...[...CONTROLS].map((control) => `${name}/${control}`)])
)
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const FIX =
  'Gild UI 0.4 draws `color="default"` in the theme\'s palette.default, as any palette color, on Checkbox, Radio and Switch too, which 0.3 drew in text.secondary: to keep the look of 0.3, drop `color` and set the theme\'s selectionControl.color, the color the three draw with no color of their own, to its text.secondary; to take palette.default, leave it.'

/** Whether a JSX attribute is `color="default"`, the string written as it is or in braces. */
function isDefaultColor(attribute: JSXOpeningElement['attributes'][number]): boolean {
  if (attribute.type !== 'JSXAttribute' || attribute.name.name !== 'color') return false
  const { value } = attribute
  const written = value?.type === 'JSXExpressionContainer' ? value.expression : value
  return written?.type === 'StringLiteral' && written.value === 'default'
}

/** The places of one script, `offset` lines below the top of its file, and the names it imports the controls under. */
function readScript(ast: File, offset: number): ScriptRead {
  const names = new Set<string>()
  for (const { module, imported, local } of ast.program.body.flatMap(valueImports)) {
    if (MODULES.has(module) && CONTROLS.has(imported)) names.add(local)
  }
  const places: Place[] = []
  if (names.size === 0) return { places, names }
  walk(ast.program, (node) => {
    if (node.type !== 'JSXOpeningElement' || node.name.type !== 'JSXIdentifier') return
    const { name } = node.name
    if (!names.has(name)) return
    for (const attribute of node.attributes.filter(isDefaultColor)) {
      places.push({
        line: attribute.loc!.start.line + offset,
        how: `\`<${name}>\` is given \`color="default"\` here.`,
      })
    }
  })
  return { places, names }
}

/** `color="default"` in a tag of a template, as text or bound to the string: `color="default"`, `:color="'default'"`. */
const ATTRIBUTE =
  /(?<=\s)(?:color\s*=\s*(["'])default\1|(?::|v-bind:)color\s*=\s*(?:"'default'"|'"default"'))/g

/** The places of a Vue template: `color="default"` in a tag of an imported control, its comments left out. */
function readTemplate(text: string, names: ReadonlySet<string>): Place[] {
  const start = text.indexOf('<template')
  if (start === -1 || names.size === 0) return []
  // A comment keeps its line breaks, so every line stays where it is.
  const template = text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
  const tags = [...names].flatMap((name) => [name, kebab(name)])
  const opening = new RegExp(String.raw`<(${tags.join('|')})(?=[\s/>])([^>]*)`, 'g')
  const places: Place[] = []
  opening.lastIndex = start
  for (let tag = opening.exec(template); tag; tag = opening.exec(template)) {
    const attributes = tag.index + 1 + tag[1].length
    for (const found of tag[2].matchAll(ATTRIBUTE)) {
      places.push({
        line: lineAt(template, attributes + found.index),
        how: `\`<${tag[1]}>\` is given \`color="default"\` here.`,
      })
    }
  }
  return places
}

/** The report items of one file: each Checkbox, Radio and Switch of Gild UI given `color="default"`. */
export function reportDefaultColor(path: string, text: string): Change[] {
  const isRead = path.endsWith('.vue') || isSourceFile(path)
  if (!isRead || !text.includes('@gild-ui/') || !/\bcolor\b[^\n]*\bdefault\b/.test(text)) return []
  const read = readComponentFile(path, text, readScript, readTemplate)
  if ('failed' in read) {
    const message = `[PARSE] ${path} could not be read as TypeScript or JavaScript, so its checkboxes, radios and switches given \`color="default"\` were not looked for: find them by hand. ${FIX} The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: read.failed, code: 'PARSE', message }]
  }
  return read.places
    .toSorted((a, b) => a.line - b.line)
    .map(({ line, how }) => ({
      kind: 'report',
      path,
      line,
      code: DEFAULT_COLOR_CODE,
      message: `[${DEFAULT_COLOR_CODE}] ${how} ${FIX} The guide: ${GUIDE}`,
    }))
}

/** Each Checkbox, Radio and Switch of Gild UI in the app's files given `color="default"`, reported. */
export const planDefaultColor = (app: MigrationApp): Change[] =>
  app.listFiles().flatMap((path) => reportDefaultColor(path, app.readFile(path)!))
