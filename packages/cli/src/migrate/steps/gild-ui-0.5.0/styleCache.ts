// Gild UI 0.5 types `styleCache` of `@gild-ui/react/engine` and `@gild-ui/vue/engine` as the engine's
// `Cache`: it was `UmberCache`, the cache `createCache` makes, which has members the engine's `Cache`
// has not. A read of one of them on `styleCache` no longer type-checks, and only a person knows what
// it was for, so the step reports each, and edits nothing (`CACHE-001`): `key`, `compat`, `inserted`,
// `sheet` and `insert`, and `registered` read by class name (`registered[name]`), where the engine's
// `registered` is a map. The binding is followed from its import - a named import, renamed or not, and
// a namespace import (`engine.styleCache`); a copy of it in a variable of the app's own is not.
import type { File, MemberExpression, Node, OptionalMemberExpression } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, parseSource, walk } from '../gild-ui-0.1.0/source'

/** The code of the report items. */
export const CACHE_CODE = 'CACHE-001'

const NAME = 'styleCache'
/** The entries that export `styleCache`. */
export const ENGINE_ENTRIES = ['@gild-ui/react/engine', '@gild-ui/vue/engine'] as const
/** The members of `UmberCache` that the engine's `Cache` does not have. */
export const UMBER_MEMBERS = ['key', 'compat', 'inserted', 'sheet', 'insert'] as const
const REGISTERED = 'registered'

const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-04-to-05')
const FIX =
  "Read what the engine's `Cache` has (`prefix` in place of `key`, `registered` as a map, `getRules(name)` for the rules of a class), or make the cache with `createCache` of the engine entry, give it to `configure({ cache })`, and read that cache, which is an `UmberCache`, in place of `styleCache`."

const entries = new Set<string>(ENGINE_ENTRIES)
const members = new Set<string>(UMBER_MEMBERS)

/** The local names `styleCache` is imported as, and those of the namespaces of an engine entry. */
function bindingsOf(ast: File): { names: Set<string>; namespaces: Set<string> } {
  const names = new Set<string>()
  const namespaces = new Set<string>()
  for (const statement of ast.program.body) {
    if (statement.type !== 'ImportDeclaration' || !entries.has(statement.source.value)) continue
    if (statement.importKind === 'type') continue
    for (const specifier of statement.specifiers) {
      if (specifier.type === 'ImportNamespaceSpecifier') namespaces.add(specifier.local.name)
      else if (
        specifier.type === 'ImportSpecifier' &&
        specifier.importKind !== 'type' &&
        (specifier.imported.type === 'Identifier'
          ? specifier.imported.name
          : specifier.imported.value) === NAME
      ) {
        names.add(specifier.local.name)
      }
    }
  }
  return { names, namespaces }
}

type Member = MemberExpression | OptionalMemberExpression

const isMember = (node: Node): node is Member =>
  node.type === 'MemberExpression' || node.type === 'OptionalMemberExpression'

/** The name of the member `node` reads, when it is written out (`a.b`, `a['b']`). */
function propertyOf(node: Member): string | undefined {
  if (!node.computed && node.property.type === 'Identifier') return node.property.name
  return node.property.type === 'StringLiteral' ? node.property.value : undefined
}

/** Whether `node` is `styleCache` as the file imported it. */
function isStyleCache(node: Node, names: Set<string>, namespaces: Set<string>): boolean {
  if (node.type === 'Identifier') return names.has(node.name)
  return (
    isMember(node) &&
    node.object.type === 'Identifier' &&
    namespaces.has(node.object.name) &&
    propertyOf(node) === NAME
  )
}

/** The member of `UmberCache` alone that `node`, a read on `styleCache`, reaches, or `undefined`. */
function umberMemberOf(node: Member, parent: Node): string | undefined {
  const property = propertyOf(node)
  if (property === undefined) return undefined
  if (members.has(property)) return property
  const isIndexed =
    property === REGISTERED && isMember(parent) && parent.object === node && parent.computed
  return isIndexed ? `${REGISTERED}[...]` : undefined
}

function planFile(path: string, text: string): Change[] {
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so its reads of \`${NAME}\` were not looked at: check each by hand. ${FIX} The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const { names, namespaces } = bindingsOf(ast)
  if (names.size === 0 && namespaces.size === 0) return []
  const reports: Change[] = []
  walk(ast.program, (node, ancestors) => {
    if (!isMember(node) || !isStyleCache(node.object, names, namespaces)) return
    const member = umberMemberOf(node, ancestors.at(-1)!)
    if (member === undefined) return
    const message = `[${CACHE_CODE}] \`${NAME}.${member}\` reads a member of \`UmberCache\` that the engine's \`Cache\` does not have: from Gild UI 0.5 \`${NAME}\` is typed as the engine's \`Cache\`, so this no longer type-checks. ${FIX} The guide: ${GUIDE}`
    reports.push({
      kind: 'report',
      path,
      line: lineAt(text, node.start!),
      code: CACHE_CODE,
      message,
    })
  })
  return reports
}

/** Every read of a member of `UmberCache` alone on `styleCache`, left to a person. */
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
