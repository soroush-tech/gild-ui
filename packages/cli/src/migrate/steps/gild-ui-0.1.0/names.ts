// The names a file already uses, so the declarations the step adds never collide with one.
import type { File, Identifier, Node } from '@babel/types'
import { walk } from './source'

export class Names {
  private readonly used = new Set<string>()

  constructor(ast: File) {
    walk(ast.program, (node) => {
      if (node.type === 'Identifier' || node.type === 'JSXIdentifier') this.used.add(node.name)
    })
  }

  /** Whether the file uses `name` nowhere yet. */
  isFree(name: string): boolean {
    return !this.used.has(name)
  }

  /** `base`, or `base2`, `base3`, ... the first the file does not use; it is used from now on. */
  claim(base: string): string {
    let name = base
    let count = 1
    while (this.used.has(name)) {
      count += 1
      name = `${base}${count}`
    }
    this.used.add(name)
    return name
  }
}

/** The names a piece of code reads: not property keys, member names, or the names inside a type. */
export function readNames(root: Node): Set<string> {
  const names = new Set<string>()
  walk(root, (node, ancestors) => {
    if (node.type.startsWith('TS') && !EXPRESSION_WRAPPERS.has(node.type)) return false
    const parent = ancestors.at(-1)
    if (node.type !== 'Identifier') return
    const isKey = parent?.type === 'ObjectProperty' && parent.key === node && !parent.computed
    const isMember =
      parent?.type === 'MemberExpression' && parent.property === node && !parent.computed
    if (!isKey && !isMember) names.add(node.name)
  })
  return names
}

/** A place a name is read at, with the chain of nodes above it (the nearest last). */
export interface Reference {
  node: Identifier
  ancestors: readonly Node[]
}

/**
 * Every place the file reads `name`, in code and in types: not in an import, not a property key or a
 * member name, and not where a declaration or a parameter binds it.
 */
export function findReferences(ast: File, name: string): Reference[] {
  const found: Reference[] = []
  walk(ast.program, (node, ancestors) => {
    if (node.type === 'ImportDeclaration') return false
    if (node.type !== 'Identifier' || node.name !== name) return
    const [grandparent, parent] = ancestors.slice(-2)
    // A key (a shorthand property's key is a copy of its value), a member name, or a name a
    // declaration, a destructuring or a parameter binds.
    const isNotRead =
      (parent.type === 'ObjectProperty' &&
        (grandparent.type === 'ObjectPattern' || (parent.key === node && !parent.computed))) ||
      (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) ||
      (parent.type === 'VariableDeclarator' && parent.id === node) ||
      ('params' in parent && (parent.params as Node[]).includes(node))
    if (!isNotRead) found.push({ node, ancestors })
  })
  return found
}

const EXPRESSION_WRAPPERS = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
])
