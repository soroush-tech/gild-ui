// The server extraction of the previous engine, in the shape a server-rendered app of 2.x wrote it:
// the factory of its server, called with the 2.x `styleCache`, gives the functions that collect a
// page's styles. They are `styleServer` of `@gild-ui/react/server` now, which reads the cache of the
// configured engine, so the factory, its import and the cache go, and each call reads `styleServer`.
// Any other shape is reported (`detect.ts`, STY-008).
import type { File, ImportDeclaration, Node, ObjectPattern } from '@babel/types'
import { PREVIOUS_ENGINE, REACT } from './data'
import { lineBreakLength, type ImportEditor } from './imports'
import { findReferences, type Names } from './names'
import type { Edit } from './source'

/** The functions of the server the factory makes, each a function of `styleServer` too. */
const SERVER_FUNCTIONS = new Set([
  'extractCritical',
  'extractCriticalToChunks',
  'constructStyleTagsFromChunks',
  'renderStylesToString',
])

/** What the step edits of a file's server extraction, and the nodes it no longer reports. */
export interface Handled {
  edits: Edit[]
  handled: Set<Node>
}

/** Takes the text from `start` to `end` out, with its line when it starts the line. */
function removeLine(text: string, start: number, end: number): Edit {
  const lineStart = text.lastIndexOf('\n', start - 1) + 1
  if (!/^[ \t]*$/.test(text.slice(lineStart, start))) return { start, end, text: '' }
  return { start: lineStart, end: end + lineBreakLength(text.slice(end)), text: '' }
}

/** `{ extractCriticalToChunks, constructStyleTagsFromChunks: tags }`: each local name, by the function it is. */
function readPattern(pattern: ObjectPattern): Map<string, string> | undefined {
  const locals = new Map<string, string>()
  for (const property of pattern.properties) {
    if (
      property.type !== 'ObjectProperty' ||
      property.key.type !== 'Identifier' ||
      property.value.type !== 'Identifier' ||
      !SERVER_FUNCTIONS.has(property.key.name)
    )
      return undefined
    locals.set(property.value.name, property.key.name)
  }
  return locals
}

export function planServerExtraction(
  text: string,
  ast: File,
  imports: ImportEditor,
  names: Names
): Handled {
  const none: Handled = { edits: [], handled: new Set() }
  const source = `${PREVIOUS_ENGINE.server}/create-instance`
  const factoryImport = ast.program.body.find(
    (statement): statement is ImportDeclaration =>
      statement.type === 'ImportDeclaration' && statement.source.value === source
  )
  const [spec] = factoryImport?.specifiers ?? []
  if (factoryImport?.specifiers.length !== 1 || spec.type !== 'ImportDefaultSpecifier') return none
  // The factory is called once, as the whole value of a `const` of its own.
  const calls = findReferences(ast, spec.local.name)
  if (calls.length !== 1) return none
  const [{ node: factory, ancestors }] = calls
  const [call, declarator, declaration, holder] = ancestors.slice(-4).reverse()
  if (
    call.type !== 'CallExpression' ||
    call.callee !== factory ||
    call.arguments.length !== 1 ||
    declarator.type !== 'VariableDeclarator' ||
    declarator.init !== call ||
    declaration.type !== 'VariableDeclaration' ||
    declaration.kind !== 'const' ||
    declaration.declarations.length !== 1 ||
    holder.type === 'ExportNamedDeclaration'
  )
    return none
  // With the cache of 2.x, which is the configured engine's now: `styleServer` reads that one.
  const [cache] = call.arguments
  if (cache.type !== 'Identifier' || imports.locals.get(cache.name)?.imported !== 'styleCache')
    return none
  const server = names.claim('styleServer')
  const reads = readCalls(ast, declarator.id, server)
  if (!reads) return none
  imports.addImport(
    `${REACT}/server`,
    server === 'styleServer' ? server : `styleServer as ${server}`
  )
  if (findReferences(ast, cache.name).length === 1) imports.dropLocal(cache.name)
  imports.dropStatement(factoryImport)
  return {
    edits: [removeLine(text, declaration.start!, declaration.end!), ...reads.edits],
    handled: new Set([factoryImport, ...reads.handled]),
  }
}

/**
 * Each read of what the factory made, as a read of `server`: a function taken out of it, called
 * (`extractCriticalToChunks(html)`), or a member of it (`instance.extractCritical(html)`). Anything
 * else (passed on, typed with `typeof`) is not the standard shape.
 */
function readCalls(ast: File, id: Node, server: string): Handled | undefined {
  const edits: Edit[] = []
  const handled = new Set<Node>()
  const locals = localsOf(id)
  if (!locals) return undefined
  for (const [local, name] of locals) {
    for (const { node, ancestors } of findReferences(ast, local)) {
      const read = readOne(node, ancestors, name, server)
      if (!read) return undefined
      edits.push(read.edit)
      if (read.call) handled.add(read.call)
    }
  }
  return { edits, handled }
}

/**
 * The locals that hold what the factory made, with the function each one is (`''` for the whole
 * instance): `const server = factory(...)` or `const { extractCritical } = factory(...)`.
 */
function localsOf(id: Node): Map<string, string> | undefined {
  if (id.type === 'Identifier') return new Map([[id.name, '']])
  if (id.type === 'ObjectPattern') return readPattern(id)
  return undefined
}

/**
 * One read of a local, as a read of `server`, and the call it is in: a function of the pattern
 * (`name`), called, or the whole instance (`''`) with one of its functions read off it.
 */
function readOne(
  node: Node,
  ancestors: readonly Node[],
  name: string,
  server: string
): { edit: Edit; call?: Node } | undefined {
  const parent = ancestors.at(-1)!
  if (name) {
    if (parent.type !== 'CallExpression' || parent.callee !== node) return undefined
    return { edit: { start: node.start!, end: node.end!, text: `${server}.${name}` }, call: parent }
  }
  if (
    parent.type !== 'MemberExpression' ||
    parent.object !== node ||
    parent.computed ||
    parent.property.type !== 'Identifier' ||
    !SERVER_FUNCTIONS.has(parent.property.name)
  )
    return undefined
  const call = ancestors.at(-2)!
  const isCalled = call.type === 'CallExpression' && call.callee === parent
  return {
    edit: { start: node.start!, end: node.end!, text: server },
    call: isCalled ? call : undefined,
  }
}
