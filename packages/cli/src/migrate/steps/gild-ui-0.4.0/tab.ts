// Gild UI 0.4 took `secondaryAction` from `Tab`: it put a control inside the `tablist`, which owns
// tabs alone. A tab's actions are a menu now, its rows as data (`contextMenuItems`, the entries a
// `Menu` takes as `items`) and its name `contextMenuLabel`; the row draws it outside the `tablist`.
// Moving a control's rows into data needs a person, so the step edits nothing and reports each place
// a `Tab` of Gild UI is given `secondaryAction`: the attribute of an element (React), the slot of a
// Vue template (`#secondaryAction`, `v-slot:secondary-action`), and the slot of a render function
// (`h(Tab, props, { secondaryAction })`).
import type { File, Node } from '@babel/types'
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

/** Where a file gives `secondaryAction` to a `Tab`, and how it is written there. */
interface Place {
  line: number
  how: string
}

/** The local names a script imports `Tab` under from Gild UI, and the name of Vue's `h`. */
function readImports(ast: File) {
  const tabs = new Set<string>()
  const renders = new Set<string>()
  for (const statement of ast.program.body) {
    if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') continue
    const module = statement.source.value
    for (const specifier of statement.specifiers) {
      if (specifier.type !== 'ImportSpecifier' || specifier.importKind === 'type') continue
      const imported = nameOfKey(specifier.imported)
      if (MODULES.has(module) && imported === NAME) tabs.add(specifier.local.name)
      if (module === 'vue' && imported === 'h') renders.add(specifier.local.name)
    }
  }
  return { tabs, renders }
}

/** The places of one script, `offset` lines below the top of its file, and the names it imports `Tab` under. */
function readScript(ast: File, offset: number): { places: Place[]; tabs: Set<string> } {
  const { tabs, renders } = readImports(ast)
  const places: Place[] = []
  if (tabs.size === 0) return { places, tabs }
  const at = (node: Node, how: string) => places.push({ line: node.loc!.start.line + offset, how })
  walk(ast.program, (node) => {
    if (node.type === 'JSXOpeningElement' && node.name.type === 'JSXIdentifier') {
      if (!tabs.has(node.name.name)) return
      for (const attribute of node.attributes) {
        if (attribute.type === 'JSXAttribute' && attribute.name.name === PROP) {
          at(attribute, `\`<${node.name.name}>\` is given \`${PROP}\` here.`)
        }
      }
    } else if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
      const [component, , children] = node.arguments
      if (!renders.has(node.callee.name) || component?.type !== 'Identifier') return
      if (!tabs.has(component.name) || children?.type !== 'ObjectExpression') return
      for (const property of children.properties) {
        if (property.type !== 'SpreadElement' && nameOfKey(property.key) === PROP) {
          at(property, `\`${component.name}\` is given the slot \`${PROP}\` here.`)
        }
      }
    }
  })
  return { places, tabs }
}

/** A component's name as a template may write it too: `tab`. */
const kebab = (name: string) =>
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

/** The places of a file; the line of a script that does not parse, if one does not. */
function readFile(path: string, text: string): { places: Place[] } | { failed: number } {
  if (!path.endsWith('.vue')) {
    const ast = parseSource(path, text)
    return ast ? { places: readScript(ast, 0).places } : { failed: 1 }
  }
  const places: Place[] = []
  const tabs = new Set<string>()
  for (const match of text.matchAll(SCRIPTS)) {
    const offset = lineAt(text, match.index + match[0].indexOf('>') + 1) - 1
    const lang = /\blang\s*=\s*["']?(\w+)/.exec(match[1])?.[1]
    // `<T>value` is a cast in TypeScript, so JSX is read only where the script's language has it.
    const ast = parseSource(`${path}.${lang === 'ts' ? 'ts' : 'tsx'}`, match[2])
    if (!ast) return { failed: offset + 1 }
    const script = readScript(ast, offset)
    places.push(...script.places)
    for (const name of script.tabs) tabs.add(name)
  }
  return { places: [...places, ...readTemplate(text, tabs)] }
}

/** The report items of one file: each place that gives a `Tab` of Gild UI `secondaryAction`. */
export function reportTab(path: string, text: string): Change[] {
  const isRead = path.endsWith('.vue') || isSourceFile(path)
  const isNamed = text.includes(PROP) || text.includes('secondary-action')
  if (!isRead || !isNamed || !text.includes('@gild-ui/')) return []
  const read = readFile(path, text)
  if ('failed' in read) {
    const message = `[PARSE] ${path} could not be read as TypeScript or JavaScript, so its tabs given \`${PROP}\` were not looked for: find them by hand. ${FIX}`
    return [{ kind: 'report', path, line: read.failed, code: 'PARSE', message }]
  }
  return read.places
    .sort((a, b) => a.line - b.line)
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
