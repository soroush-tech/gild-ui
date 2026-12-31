// Gild UI 0.5 deprecates `styleCache` of `@gild-ui/react/engine` and `@gild-ui/vue/engine`, removed in
// 0.6: `getStyleCache()` returns the cache the engine writes to when it is called, where `styleCache` is
// a live binding that a module copying it before `configure` keeps the first of. The step rewrites a
// named import of `styleCache`, renamed or not, to `getStyleCache`, and each use of the binding to
// `getStyleCache()`; what it cannot rewrite with one right answer is reported (`CACHE-002`): a namespace
// import (`engine.styleCache`), a re-export, a file that declares the name again or has a
// `getStyleCache` of its own, two imports of it, and a type that reads it.
//
// 0.5 also types the cache as the engine's `Cache`: it was `UmberCache`, the cache `createCache` makes,
// which has members the engine's `Cache` has not. A read of one of them no longer type-checks, and only
// a person knows what it was for, so each is reported (`CACHE-001`): `key`, `compat`, `inserted`,
// `sheet` and `insert`, and `registered` read by class name (`registered[name]`), where the engine's
// `registered` is a map. A copy of the binding in a variable of the app's own is not followed.
import type {
  File,
  Identifier,
  ImportDeclaration,
  ImportSpecifier,
  MemberExpression,
  Node,
  OptionalMemberExpression,
} from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import {
  applyEdits,
  isSourceFile,
  lineAt,
  nameOfKey,
  parseSource,
  shiftLine,
  walk,
  type Edit,
} from '../gild-ui-0.1.0/source'

/** The code of the reads of a member only `UmberCache` has. */
export const CACHE_CODE = 'CACHE-001'
/** The code of a `styleCache` migrate does not rewrite. */
export const REWRITE_CODE = 'CACHE-002'

const NAME = 'styleCache'
const GETTER = 'getStyleCache'
/** The entries that export `styleCache` and `getStyleCache`. */
export const ENGINE_ENTRIES = ['@gild-ui/react/engine', '@gild-ui/vue/engine'] as const
/** The members of `UmberCache` that the engine's `Cache` does not have. */
export const UMBER_MEMBERS = ['key', 'compat', 'inserted', 'sheet', 'insert'] as const
const REGISTERED = 'registered'

const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-04-to-05')
const FIX =
  "Read what the engine's `Cache` has (`prefix` in place of `key`, `registered` as a map, `getRules(name)` for the rules of a class), or make the cache with `createCache` of the engine entry, give it to `configure({ cache })`, and read that cache, which is an `UmberCache`, in place of `getStyleCache()`."
const WHY =
  '`styleCache` is deprecated in Gild UI 0.5 and removed in 0.6: `getStyleCache()` returns the cache the engine writes to when it is called, so call it where the cache is used.'

const entries = new Set<string>(ENGINE_ENTRIES)
const members = new Set<string>(UMBER_MEMBERS)

type Member = MemberExpression | OptionalMemberExpression
type Report = Extract<Change, { kind: 'report' }>

const isMember = (node: Node): node is Member =>
  node.type === 'MemberExpression' || node.type === 'OptionalMemberExpression'

const importedName = (specifier: ImportSpecifier): string =>
  specifier.imported.type === 'Identifier' ? specifier.imported.name : specifier.imported.value

/** A named import of `styleCache` from an engine entry. */
interface Binding {
  local: string
  specifier: ImportSpecifier
  declaration: ImportDeclaration
}

/** The value imports of the engine entries: `styleCache` by name, the namespaces, and `getStyleCache` as itself, by entry. */
function readImports(ast: File) {
  const bindings: Binding[] = []
  const namespaces = new Set<string>()
  const getters = new Map<string, ImportSpecifier>()
  for (const declaration of ast.program.body) {
    if (declaration.type !== 'ImportDeclaration' || !entries.has(declaration.source.value)) continue
    if (declaration.importKind === 'type') continue
    for (const specifier of declaration.specifiers) {
      if (specifier.type === 'ImportNamespaceSpecifier') namespaces.add(specifier.local.name)
      if (specifier.type !== 'ImportSpecifier' || specifier.importKind === 'type') continue
      const name = importedName(specifier)
      if (name === NAME) bindings.push({ local: specifier.local.name, specifier, declaration })
      else if (name === GETTER && specifier.local.name === GETTER)
        getters.set(declaration.source.value, specifier)
    }
  }
  return { bindings, namespaces, getters }
}

/** The identifiers a pattern declares, or a target of an assignment writes (a member writes none). */
function patternIds(node: Node): Identifier[] {
  switch (node.type) {
    case 'Identifier':
      return [node]
    case 'ObjectPattern':
      return node.properties.flatMap((property) =>
        patternIds(property.type === 'ObjectProperty' ? property.value : property)
      )
    case 'ArrayPattern':
      return node.elements.flatMap((element) => (element ? patternIds(element) : []))
    case 'AssignmentPattern':
      return patternIds(node.left)
    case 'RestElement':
      return patternIds(node.argument)
    case 'TSParameterProperty':
      return patternIds(node.parameter)
    default:
      return []
  }
}

/** The identifiers `node` declares in the file's scopes, or writes. */
function declaredBy(node: Node): Identifier[] {
  switch (node.type) {
    case 'AssignmentExpression':
      return patternIds(node.left)
    case 'VariableDeclarator':
      return patternIds(node.id)
    case 'FunctionDeclaration':
    case 'FunctionExpression':
      return [...(node.id ? [node.id] : []), ...node.params.flatMap(patternIds)]
    case 'ArrowFunctionExpression':
    case 'ObjectMethod':
    case 'ClassMethod':
    case 'ClassPrivateMethod':
      return node.params.flatMap(patternIds)
    case 'ClassDeclaration':
    case 'ClassExpression':
    case 'TSEnumDeclaration':
      return node.id ? [node.id] : []
    case 'CatchClause':
      return node.param ? patternIds(node.param) : []
    case 'ImportSpecifier':
    case 'ImportDefaultSpecifier':
    case 'ImportNamespaceSpecifier':
      return [node.local]
    default:
      return []
  }
}

/** Each name the file declares or writes, anywhere, with the identifiers that do. */
function declarationsOf(ast: File): Map<string, Identifier[]> {
  const declared = new Map<string, Identifier[]>()
  walk(ast.program, (node) => {
    for (const id of declaredBy(node)) declared.set(id.name, [...(declared.get(id.name) ?? []), id])
  })
  return declared
}

/** Whether `node`, an identifier inside `parent`, is a name written in place (a member, a key) and not a use of a binding. */
function isKey(node: Node, parent: Node): boolean {
  if (isMember(parent)) return parent.property === node && !parent.computed
  switch (parent.type) {
    case 'ObjectProperty':
    case 'ObjectMethod':
    case 'ClassProperty':
    case 'ClassMethod':
      return parent.key === node && !parent.computed
    default:
      return false
  }
}

const isTypeRead = (node: Node, parent: Node) =>
  parent.type === 'TSTypeQuery' || (parent.type === 'TSQualifiedName' && parent.left === node)

/** The nodes that hold types alone, where a name is never a use of the binding. */
const TYPE_NODES = new Set<string>([
  'TSTypeAnnotation',
  'TSTypeParameterInstantiation',
  'TSTypeParameterDeclaration',
  'TSTypeAliasDeclaration',
  'TSInterfaceDeclaration',
  'TSDeclareFunction',
])

/** Whether `node`, inside `parent`, is a type: one of the nodes above, or the type of `value as T`. */
const isTypeOnly = (node: Node, parent: Node | undefined): boolean =>
  TYPE_NODES.has(node.type) ||
  ((parent?.type === 'TSAsExpression' ||
    parent?.type === 'TSSatisfiesExpression' ||
    parent?.type === 'TSTypeAssertion') &&
    parent.typeAnnotation === node)

/** What makes the import of `binding` one migrate does not rewrite, or `undefined`. */
function blockerOf(
  { local, declaration }: Binding,
  context: ReturnType<typeof readImports> & { ast: File; declared: Map<string, Identifier[]> }
): string | undefined {
  const { ast, declared, bindings, getters } = context
  if (bindings.length > 1)
    return `the file imports \`${NAME}\` more than once, of each entry its own cache`
  if (declared.get(local)!.length > 1) return `\`${local}\` is declared again in the file`
  const getter = getters.get(declaration.source.value)
  const ownGetters = (declared.get(GETTER) ?? []).filter((id) => id !== getter?.local)
  if (ownGetters.length > 0) return `the file has a \`${GETTER}\` of its own`
  let found: string | undefined
  walk(ast.program, (node, ancestors) => {
    if (found !== undefined || node.type !== 'Identifier' || node.name !== local) return
    const parent = ancestors.at(-1)!
    if (parent.type === 'ExportSpecifier') found = `the file exports \`${local}\``
    else if (isTypeRead(node, parent)) found = `a type reads \`typeof ${local}\``
  })
  return found
}

/** The edits that make the import of `binding` `getStyleCache`, and each use of it `getStyleCache()`. */
function rewriteOf(
  { local, specifier, declaration }: Binding,
  { ast, text }: { ast: File; text: string },
  hasGetter: boolean
): Edit[] {
  const edits: Edit[] = [importEdit(specifier, declaration, text, hasGetter)]
  walk(ast.program, (node, ancestors) => {
    // The imports declare names, and the one of `binding` is `importEdit`'s; a type has no use of a value.
    if (node.type === 'ImportDeclaration' || isTypeOnly(node, ancestors.at(-1))) return false
    if (node.type === 'ObjectProperty' && node.shorthand && node.key.type === 'Identifier') {
      if (node.key.name !== local) return
      edits.push({ start: node.start!, end: node.end!, text: `${local}: ${GETTER}()` })
      return false
    }
    if (node.type !== 'Identifier' || node.name !== local) return
    if (isKey(node, ancestors.at(-1)!)) return
    edits.push({ start: node.start!, end: node.end!, text: `${GETTER}()` })
  })
  return edits
}

/**
 * `getStyleCache` in place of the specifier, or, when the file imports `getStyleCache` of that entry
 * already, the specifier taken away with its comma, or the whole import (and its line) when it is the
 * only one. An engine entry has no default export, so every specifier beside it is a named one.
 */
function importEdit(
  specifier: ImportSpecifier,
  declaration: ImportDeclaration,
  text: string,
  hasGetter: boolean
): Edit {
  if (!hasGetter) return { start: specifier.start!, end: specifier.end!, text: GETTER }
  const { specifiers } = declaration
  const index = specifiers.indexOf(specifier)
  const next = specifiers[index + 1]
  if (next) return { start: specifier.start!, end: next.start!, text: '' }
  const previous = specifiers[index - 1]
  if (previous) return { start: previous.end!, end: specifier.end!, text: '' }
  const end = declaration.end!
  const lineEnd = /^\r?\n/.exec(text.slice(end))?.[0].length ?? 0
  return { start: declaration.start!, end: end + lineEnd, text: '' }
}

/** The name of the member `node` reads, when it is written out (`a.b`, `a['b']`). */
function propertyOf(node: Member): string | undefined {
  if (!node.computed && node.property.type === 'Identifier') return node.property.name
  return node.property.type === 'StringLiteral' ? node.property.value : undefined
}

/** Whether `node` is `styleCache` read through a namespace of an engine entry. */
const isNamespaceRead = (node: Node, namespaces: Set<string>): node is Member =>
  isMember(node) &&
  node.object.type === 'Identifier' &&
  namespaces.has(node.object.name) &&
  propertyOf(node) === NAME

/** The member of `UmberCache` alone that `node`, a read on `styleCache`, reaches, or `undefined`. */
function umberMemberOf(node: Member, parent: Node): string | undefined {
  const property = propertyOf(node)
  if (property === undefined) return undefined
  if (members.has(property)) return property
  const isIndexed =
    property === REGISTERED && isMember(parent) && parent.object === node && parent.computed
  return isIndexed ? `${REGISTERED}[...]` : undefined
}

const report = (path: string, text: string, node: Node, code: string, message: string): Report => ({
  kind: 'report',
  path,
  line: lineAt(text, node.start!),
  code,
  message: `[${code}] ${message} The guide: ${GUIDE}`,
})

/** The reports of what migrate leaves of `styleCache` read through a namespace or re-exported from an engine entry. */
function namespaceAndExportReports(
  path: string,
  text: string,
  ast: File,
  namespaces: Set<string>
): Report[] {
  const reports: Report[] = []
  walk(ast.program, (node) => {
    if (isNamespaceRead(node, namespaces)) {
      const written = text.slice(node.start!, node.end!)
      const object = text.slice(node.object.start!, node.object.end!)
      const message = `\`${written}\` reads \`${NAME}\` through a namespace import, which migrate does not rewrite: write \`${object}.${GETTER}()\` in its place. ${WHY}`
      reports.push(report(path, text, node, REWRITE_CODE, message))
    }
    const isReExport =
      node.type === 'ExportNamedDeclaration' &&
      node.source != null &&
      entries.has(node.source.value) &&
      node.exportKind !== 'type' &&
      node.specifiers.some(
        (specifier) =>
          specifier.type === 'ExportSpecifier' &&
          specifier.exportKind !== 'type' &&
          nameOfKey(specifier.local) === NAME
      )
    if (isReExport) {
      const message = `The file re-exports \`${NAME}\` of \`${node.source!.value}\`, which migrate does not rewrite: export \`${GETTER}\` in its place, and have the modules that import it call it. ${WHY}`
      reports.push(report(path, text, node, REWRITE_CODE, message))
    }
  })
  return reports
}

/** The reads of a member only `UmberCache` has, on the imported binding or through a namespace. */
function umberReports(
  path: string,
  text: string,
  ast: File,
  locals: Set<string>,
  namespaces: Set<string>
): Report[] {
  const reports: Report[] = []
  walk(ast.program, (node, ancestors) => {
    if (!isMember(node)) return
    const { object } = node
    const isCache =
      (object.type === 'Identifier' && locals.has(object.name)) ||
      isNamespaceRead(object, namespaces)
    if (!isCache) return
    const member = umberMemberOf(node, ancestors.at(-1)!)
    if (member === undefined) return
    const message = `\`${NAME}.${member}\` reads a member of \`UmberCache\` that the engine's \`Cache\` does not have: from Gild UI 0.5 the cache of the engine entry (\`${GETTER}()\`, and \`${NAME}\`, deprecated) is typed as the engine's \`Cache\`, so this no longer type-checks. ${FIX}`
    reports.push(report(path, text, node, CACHE_CODE, message))
  })
  return reports
}

function planFile(path: string, text: string): Change[] {
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `${path} could not be read as source, so its \`${NAME}\` was not rewritten: import \`${GETTER}\` in its place and write \`${GETTER}()\` at each use by hand. ${WHY} ${FIX}`
    return [
      {
        kind: 'report',
        path,
        line: 1,
        code: 'PARSE',
        message: `[PARSE] ${message} The guide: ${GUIDE}`,
      },
    ]
  }
  const imports = readImports(ast)
  const { bindings, namespaces, getters } = imports
  const declared = declarationsOf(ast)
  const edits: Edit[] = []
  const reports: Report[] = [...namespaceAndExportReports(path, text, ast, namespaces)]
  for (const binding of bindings) {
    const blocker = blockerOf(binding, { ...imports, ast, declared })
    if (blocker === undefined) {
      edits.push(
        ...rewriteOf(binding, { ast, text }, getters.has(binding.declaration.source.value))
      )
      continue
    }
    const alias = binding.local === NAME ? '' : ` (as \`${binding.local}\`)`
    const message = `The import of \`${NAME}\` from \`${binding.declaration.source.value}\`${alias} is not rewritten, as ${blocker}: import \`${GETTER}\` in its place and write \`${GETTER}()\` at each use. ${WHY}`
    reports.push(report(path, text, binding.specifier, REWRITE_CODE, message))
  }
  const locals = new Set(bindings.map(({ local }) => local))
  reports.push(...umberReports(path, text, ast, locals, namespaces))
  if (edits.length === 0) return reports
  // The line of each report in the file as migrate leaves it: taking an import away can join two lines.
  const shifted = reports.map((change) => ({
    ...change,
    line: shiftLine(text, edits, change.line!),
  }))
  return [{ kind: 'edit', path, after: applyEdits(text, edits) }, ...shifted]
}

/** Each named import of `styleCache` rewritten to `getStyleCache()`, and what is left to a person. */
export function planStyleCache(app: MigrationApp): Change[] {
  return app
    .listFiles()
    .filter(isSourceFile)
    .flatMap((path) => {
      const text = app.readFile(path)!
      const isRelevant = text.includes(NAME) && ENGINE_ENTRIES.some((entry) => text.includes(entry))
      return isRelevant ? planFile(path, text) : []
    })
}
