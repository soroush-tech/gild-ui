// The one change of 0.2.0 an app may see in its own code: TransferList's lists lost the padding and
// the shadow a filter of attribute names had given them by mistake. Every place an app uses it is
// reported. A source file is read with the parser of the first step; a Vue single-file component has
// its scripts read the same way and its template searched for the tags of what they import.
import type { File, Identifier, ImportDeclaration, Node, StringLiteral } from '@babel/types'
import type { Change } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, parseSource, walk } from '../gild-ui-0.1.0/source'

const NAME = 'TransferList'
const PACKAGES = ['@gild-ui/react', '@gild-ui/vue', '@gild-ui/react-native']
/** The entry of TransferList in each package. */
const ENTRIES = new Set(PACKAGES.map((name) => `${name}/${NAME}`))
/** The modules an app imports it from: each entry, and each package's root. */
const MODULES = new Set([...ENTRIES, ...PACKAGES])

/** The code of the report item, after the ids of the first step's inventory. */
export const CODE = 'CMP-012'
const LISTS =
  "TransferList's lists have no padding or shadow of their own any more: if the app relied on the 16px padding inside the lists, add it with `slotProps.list` or `theme.components.TransferList.styleOverrides.list`."
const GUIDE = docsLink('packages/react/src/TransferList/README.md#overriding-the-css')

type Kind = 'use' | 'import' | 'export'

const DETAILS: Record<Kind, string> = {
  use: `${NAME} is used here.`,
  import: `${NAME} is imported here.`,
  export: `${NAME} is exported here.`,
}

/** What the scripts of a file hold: the names they import TransferList as, and its places. */
interface Found {
  /** Each local name, and the line of its import. */
  locals: Map<string, number>
  /** Each line that uses it, and how. */
  places: Map<number, Kind>
  /** The local names something uses. */
  used: Set<string>
}

const nameOf = (node: Identifier | StringLiteral) =>
  node.type === 'Identifier' ? node.name : node.value

const lineOf = (node: Node, offset: number) => node.loc!.start.line + offset

/** Whether an identifier names a binding: not a property, a key, or a name an import or export lists. */
function isReference(node: Node, parent: Node): boolean {
  switch (parent.type) {
    case 'ImportSpecifier':
    case 'ExportSpecifier':
      return false
    case 'MemberExpression':
    case 'OptionalMemberExpression':
      return parent.computed || parent.property !== node
    case 'ObjectProperty':
      return parent.computed || parent.key !== node
    default:
      return true
  }
}

/** Whether an export statement passes TransferList on: by its name, or all of its entry. */
function isExported(statement: Node): boolean {
  if (statement.type === 'ExportAllDeclaration') return ENTRIES.has(statement.source.value)
  if (statement.type !== 'ExportNamedDeclaration' || statement.exportKind === 'type') return false
  const module = statement.source?.value
  if (module === undefined || !MODULES.has(module)) return false
  return statement.specifiers.some((specifier) =>
    specifier.type === 'ExportSpecifier' ? nameOf(specifier.local) === NAME : ENTRIES.has(module)
  )
}

/** One name an import of a TransferList module takes: the component, or the whole entry. */
function readSpecifier(
  specifier: ImportDeclaration['specifiers'][number],
  module: string,
  offset: number,
  found: Found
): void {
  if (specifier.type !== 'ImportSpecifier') {
    // A default or namespace import of the entry: what it is read as is not followed.
    if (ENTRIES.has(module)) found.places.set(lineOf(specifier, offset), 'import')
  } else if (specifier.importKind !== 'type' && nameOf(specifier.imported) === NAME) {
    found.locals.set(specifier.local.name, lineOf(specifier, offset))
  }
}

/** The imports and exports of TransferList at the top of a script; a type is none. */
function readModuleStatements(ast: File, offset: number, found: Found): void {
  for (const statement of ast.program.body) {
    if (isExported(statement)) found.places.set(lineOf(statement, offset), 'export')
    if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') continue
    const module = statement.source.value
    if (!MODULES.has(module)) continue
    for (const specifier of statement.specifiers) readSpecifier(specifier, module, offset, found)
  }
}

/** Every use of the imported names in a script: an element, a reference, and a lazy `import()`. */
function readUses(ast: File, offset: number, found: Found): void {
  const use = (name: string, node: Node) => {
    found.used.add(name)
    found.places.set(lineOf(node, offset), 'use')
  }
  walk(ast, (node, ancestors) => {
    if (node.type === 'JSXOpeningElement' && node.name.type === 'JSXIdentifier') {
      if (found.locals.has(node.name.name)) use(node.name.name, node)
    } else if (node.type === 'Identifier') {
      if (found.locals.has(node.name) && isReference(node, ancestors.at(-1)!)) use(node.name, node)
    } else if (node.type === 'ImportExpression' && node.source.type === 'StringLiteral') {
      if (ENTRIES.has(node.source.value)) found.places.set(lineOf(node, offset), 'import')
    }
  })
}

/** Reads one script, `offset` lines below the top of its file, into `found`; false when it does not parse. */
function readScript(path: string, text: string, offset: number, found: Found): boolean {
  const ast = parseSource(path, text)
  if (!ast) return false
  readModuleStatements(ast, offset, found)
  readUses(ast, offset, found)
  return true
}

/** A component's name as a template may write it too: `transfer-list`. */
const kebab = (name: string) =>
  name.replace(
    /[A-Z]/g,
    (letter: string, index: number) => (index ? '-' : '') + letter.toLowerCase()
  )

/** The tags of the imported names in the template of a Vue component, its comments left out. */
function readTemplate(text: string, found: Found): void {
  const start = text.indexOf('<template')
  const names = [...found.locals.keys()]
  if (start === -1 || names.length === 0) return
  // A comment keeps its line breaks, so every line stays where it is.
  const template = text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
  const spellings = new Map(
    names.flatMap((name) => [
      [name, name],
      [kebab(name), name],
    ])
  )
  const tags = new RegExp(String.raw`<(${[...spellings.keys()].join('|')})(?=[\s/>])`, 'g')
  tags.lastIndex = start
  for (let match = tags.exec(template); match; match = tags.exec(template)) {
    found.used.add(spellings.get(match[1])!)
    found.places.set(lineAt(template, match.index), 'use')
  }
}

const SCRIPTS = /<script\b([^>]*)>([\s\S]*?)<\/script>/g

/** A Vue single-file component: each script, then the template. The line of a script that does not parse, if one does not. */
function readComponent(path: string, text: string, found: Found): number | undefined {
  for (const match of text.matchAll(SCRIPTS)) {
    const start = match.index + match[0].indexOf('>') + 1
    const lang = /\blang\s*=\s*["']?(\w+)/.exec(match[1])?.[1]
    const offset = lineAt(text, start) - 1
    // `<T>value` is a cast in TypeScript, so JSX is read only where the script's language has it.
    const extension = lang === 'ts' ? 'ts' : 'tsx'
    if (!readScript(`${path}.${extension}`, match[2], offset, found)) return offset + 1
  }
  readTemplate(text, found)
  return undefined
}

/** The line of a file that does not parse, if it does not, once its places are in `found`. */
const readFile = (path: string, text: string, found: Found): number | undefined => {
  if (path.endsWith('.vue')) return readComponent(path, text, found)
  return readScript(path, text, 0, found) ? undefined : 1
}

/** The report items of one file of the app: each place that uses TransferList. */
export function reportTransferList(path: string, text: string): Change[] {
  const isRead = path.endsWith('.vue') || isSourceFile(path)
  if (!isRead || !text.includes(NAME) || !/@gild-ui\/(?:react|vue)/.test(text)) return []
  const found: Found = { locals: new Map(), places: new Map(), used: new Set() }
  const failed = readFile(path, text, found)
  if (failed !== undefined) {
    const message = `[PARSE] ${path} could not be read as TypeScript or JavaScript, so its uses of TransferList were not looked for: find them by hand. ${LISTS}`
    return [{ kind: 'report', path, line: failed, code: 'PARSE', message }]
  }
  // An import that nothing in the file uses is reported where it is: what reads it is elsewhere.
  for (const [local, line] of found.locals) {
    if (!found.used.has(local)) found.places.set(line, 'import')
  }
  return [...found.places]
    .sort(([a], [b]) => a - b)
    .map(([line, kind]) => ({
      kind: 'report',
      path,
      line,
      code: CODE,
      message: `[${CODE}] ${DETAILS[kind]} ${LISTS} The guide: ${GUIDE}`,
    }))
}
