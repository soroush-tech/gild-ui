// Gild UI 0.4 took `secondaryAction` from `Tab`: it put a control inside the `tablist`, which owns
// tabs alone. A tab's actions are a menu now, its rows as data (`contextMenuItems`, the entries a
// `Menu` takes as `items`) and its name `contextMenuLabel`; the row draws it outside the `tablist`.
// Moving a control's rows into data needs a person, so the step edits nothing and reports each place
// a `Tab` of Gild UI is given `secondaryAction`: the attribute of an element (React), the slot of a
// Vue template (`#secondaryAction`, `v-slot:secondary-action`), and the slot of a render function
// (`h(Tab, props, { secondaryAction })`).
import type { CallExpression, File, JSXOpeningElement, Node, Statement } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, nameOfKey, parseSource, walk } from '../gild-ui-0.1.0/source'

/** The code of the report items. */
export const TAB_CODE = 'TAB-001'

const NAME = 'Tab'
const PROP = 'secondaryAction'
const PACKAGES = [
  '@gild-ui/react',
  '@gild-ui/react-native',
  '@gild-ui/react-hybrid',
  '@gild-ui/vue',
]
/** The modules an app imports `Tab` from: each package's root and its `/Tabs` entry. */
const MODULES = new Set(PACKAGES.flatMap((name) => [name, `${name}/Tabs`]))
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const FIX =
  "Gild UI 0.4 took `secondaryAction` from `Tab`, as it put a control inside the tablist: give the tab its actions as the rows of a menu, `contextMenuItems` (the entries a Menu takes as `items`, each with its `onClick`), and name the menu with `contextMenuLabel`. The tab draws the button that opens it, and Shift+F10 opens it from the focused tab. Something to show that is not a control, a badge, goes in `label`; `slotProps.secondaryAction` and the theme's `styleOverrides.secondaryAction` of `Tab` are `contextMenuButton` now."

/** A place a file gives a component a prop, and how it is written there. */
export interface Place {
  line: number
  how: string
}

/** What one script of a file holds: its places, and the local names it imports the component under. */
export interface ScriptRead {
  places: Place[]
  names: Set<string>
}

/** A name a statement imports as a value: the module, the name it has there and the local name. */
interface ValueImport {
  module: string
  imported: string | undefined
  local: string
}

/** The names an `import` of values brings in by name; none from another statement. */
export function valueImports(statement: Statement): ValueImport[] {
  if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') return []
  return statement.specifiers.flatMap((specifier) =>
    specifier.type === 'ImportSpecifier' && specifier.importKind !== 'type'
      ? [
          {
            module: statement.source.value,
            imported: nameOfKey(specifier.imported),
            local: specifier.local.name,
          },
        ]
      : []
  )
}

/** The local names a script imports `Tab` under from Gild UI, and the name of Vue's `h`. */
function readImports(ast: File) {
  const tabs = new Set<string>()
  const renders = new Set<string>()
  for (const { module, imported, local } of ast.program.body.flatMap(valueImports)) {
    if (MODULES.has(module) && imported === NAME) tabs.add(local)
    if (module === 'vue' && imported === 'h') renders.add(local)
  }
  return { tabs, renders }
}

/** A node that gives a `Tab` `secondaryAction`, and how it is written there. */
interface Found {
  node: Node
  how: string
}

/** The attributes `secondaryAction` of an element of an imported `Tab`. */
function attributesOf(element: JSXOpeningElement, tabs: ReadonlySet<string>): Found[] {
  if (element.name.type !== 'JSXIdentifier' || !tabs.has(element.name.name)) return []
  const name = element.name.name
  return element.attributes.flatMap((attribute) =>
    attribute.type === 'JSXAttribute' && attribute.name.name === PROP
      ? [{ node: attribute, how: `\`<${name}>\` is given \`${PROP}\` here.` }]
      : []
  )
}

/** The slots `secondaryAction` of Vue's `h(Tab, props, { ... })`, an imported `Tab` given to the imported `h`. */
function slotsOf(
  call: CallExpression,
  tabs: ReadonlySet<string>,
  renders: ReadonlySet<string>
): Found[] {
  const [component, , children] = call.arguments
  if (call.callee.type !== 'Identifier' || !renders.has(call.callee.name)) return []
  if (component?.type !== 'Identifier' || !tabs.has(component.name)) return []
  if (children?.type !== 'ObjectExpression') return []
  return children.properties.flatMap((property) =>
    property.type !== 'SpreadElement' && nameOfKey(property.key) === PROP
      ? [{ node: property, how: `\`${component.name}\` is given the slot \`${PROP}\` here.` }]
      : []
  )
}

/** The places of one script, `offset` lines below the top of its file, and the names it imports `Tab` under. */
function readScript(ast: File, offset: number): ScriptRead {
  const { tabs, renders } = readImports(ast)
  const places: Place[] = []
  if (tabs.size === 0) return { places, names: tabs }
  walk(ast.program, (node) => {
    let found: Found[] = []
    if (node.type === 'JSXOpeningElement') found = attributesOf(node, tabs)
    else if (node.type === 'CallExpression') found = slotsOf(node, tabs, renders)
    for (const { node: at, how } of found) places.push({ line: at.loc!.start.line + offset, how })
  })
  return { places, names: tabs }
}

/** A component's name as a template may write it too: `tab`. */
export const kebab = (name: string) =>
  name.replace(
    /[A-Z]/g,
    (letter: string, index: number) => (index ? '-' : '') + letter.toLowerCase()
  )

/** The slot of `secondaryAction` as a template writes it: `#secondaryAction`, `v-slot:secondary-action`. */
const SLOT = /(?:#|v-slot:)(?:secondaryAction|secondary-action)(?=[\s=/>])/g

/** The places of a Vue template: the slot `secondaryAction` inside a tag of an imported `Tab`, its comments left out. */
function readTemplate(text: string, tabs: ReadonlySet<string>): Place[] {
  const start = text.indexOf('<template')
  if (start === -1 || tabs.size === 0) return []
  // A comment keeps its line breaks, so every line stays where it is.
  const template = text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
  const names = [...tabs].flatMap((name) => [name, kebab(name)])
  const opening = new RegExp(String.raw`<(${names.join('|')})(?=[\s/>])`, 'g')
  const places: Place[] = []
  opening.lastIndex = start
  for (let tag = opening.exec(template); tag; tag = opening.exec(template)) {
    // A tab that closes itself has no slots; another's content runs to its closing tag, as tabs are not
    // nested in one another.
    if (template[template.indexOf('>', tag.index) - 1] === '/') continue
    const end = template.indexOf(`</${tag[1]}`, tag.index)
    const content = template.slice(tag.index, end === -1 ? undefined : end)
    for (const slot of content.matchAll(SLOT)) {
      places.push({
        line: lineAt(template, tag.index + slot.index),
        how: `\`<${tag[1]}>\` is given the slot \`${PROP}\` here.`,
      })
    }
  }
  return places
}

const SCRIPTS = /<script\b([^>]*)>([\s\S]*?)<\/script>/g

/**
 * The places of a file, each script read by `readScript`, and a Vue file's template by `readTemplate` with
 * the names its scripts import the component under; the line of a script that does not parse, if one does
 * not.
 */
export function readComponentFile(
  path: string,
  text: string,
  readScript: (ast: File, offset: number) => ScriptRead,
  readTemplate: (text: string, names: ReadonlySet<string>) => Place[]
): { places: Place[] } | { failed: number } {
  if (!path.endsWith('.vue')) {
    const ast = parseSource(path, text)
    return ast ? { places: readScript(ast, 0).places } : { failed: 1 }
  }
  const places: Place[] = []
  const names = new Set<string>()
  for (const match of text.matchAll(SCRIPTS)) {
    const offset = lineAt(text, match.index + match[0].indexOf('>') + 1) - 1
    const lang = /\blang\s*=\s*["']?(\w+)/.exec(match[1])?.[1]
    // `<T>value` is a cast in TypeScript, so JSX is read only where the script's language has it.
    const ast = parseSource(`${path}.${lang === 'ts' ? 'ts' : 'tsx'}`, match[2])
    if (!ast) return { failed: offset + 1 }
    const script = readScript(ast, offset)
    places.push(...script.places)
    for (const name of script.names) names.add(name)
  }
  return { places: [...places, ...readTemplate(text, names)] }
}

/** The report items of one file: each place that gives a `Tab` of Gild UI `secondaryAction`. */
export function reportTab(path: string, text: string): Change[] {
  const isRead = path.endsWith('.vue') || isSourceFile(path)
  const isNamed = text.includes(PROP) || text.includes('secondary-action')
  if (!isRead || !isNamed || !text.includes('@gild-ui/')) return []
  const read = readComponentFile(path, text, readScript, readTemplate)
  if ('failed' in read) {
    const message = `[PARSE] ${path} could not be read as TypeScript or JavaScript, so its tabs given \`${PROP}\` were not looked for: find them by hand. ${FIX}`
    return [{ kind: 'report', path, line: read.failed, code: 'PARSE', message }]
  }
  return read.places
    .toSorted((a, b) => a.line - b.line)
    .map(({ line, how }) => ({
      kind: 'report',
      path,
      line,
      code: TAB_CODE,
      message: `[${TAB_CODE}] ${how} ${FIX} The guide: ${GUIDE}`,
    }))
}

/** Each place in the app's files that gives a `Tab` of Gild UI `secondaryAction`, reported. */
export const planTab = (app: MigrationApp): Change[] =>
  app.listFiles().flatMap((path) => reportTab(path, app.readFile(path)!))
