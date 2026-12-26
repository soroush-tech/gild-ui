// Whether an app has still to take the step though it lists @gild-ui/react 0.1.0 or later: a file
// still imports a module of an old package that the step moves. The step keeps an old package the
// app reads a file of by path (IMP-INSIDE), so the package list alone cannot tell.
import type { ExportNamedDeclaration, ImportDeclaration, Node } from '@babel/types'
import type { AppFiles } from '#src/migrate/simulate'
import { OLD_PACKAGES, resolveName, ruleOfPath } from './data'
import { nameOf } from './imports'
import { isSourceFile, parseSource, walk } from './source'

/** A file read by path, not a module: one with a query (`?raw`), or a file name (`package.json`). */
const isFileRead = (specifier: string): boolean => {
  if (specifier.includes('?')) return true
  const slash = specifier.lastIndexOf('/')
  return slash !== -1 && specifier.slice(slash + 1).includes('.')
}

/** The module a node imports, and the names it takes: `undefined` for the whole module. */
interface Import {
  specifier: string
  names?: string[]
}

/** The names a statement takes, or `undefined` when it takes the whole module (a default, a namespace). */
function namesOf(
  specifiers: ImportDeclaration['specifiers'] | ExportNamedDeclaration['specifiers']
): string[] | undefined {
  const names: string[] = []
  for (const spec of specifiers) {
    if (spec.type === 'ImportSpecifier') names.push(nameOf(spec.imported))
    else if (spec.type === 'ExportSpecifier') names.push(nameOf(spec.local))
    else return undefined
  }
  return names
}

/** What a node imports: `import`, `export ... from`, `import()` and `require` of a string. */
function importOf(node: Node): Import | undefined {
  switch (node.type) {
    case 'ImportDeclaration':
      return { specifier: node.source.value, names: namesOf(node.specifiers) }
    case 'ExportNamedDeclaration':
      return node.source
        ? { specifier: node.source.value, names: namesOf(node.specifiers) }
        : undefined
    case 'ExportAllDeclaration':
      return { specifier: node.source.value }
    case 'ImportExpression':
      return node.source.type === 'StringLiteral' ? { specifier: node.source.value } : undefined
    case 'CallExpression': {
      const [argument] = node.arguments
      const isRequire = node.callee.type === 'Identifier' && node.callee.name === 'require'
      return isRequire && argument?.type === 'StringLiteral'
        ? { specifier: argument.value }
        : undefined
    }
    default:
      return undefined
  }
}

/**
 * Whether the step moves an import: a path of an old package it moves whole, or names of one it
 * splits by name. A path it does not know (IMP-UNKNOWN), a whole import of one it splits
 * (IMP-SPLIT) and a file read by path stay as they are, for a person.
 */
function isMoved({ specifier, names }: Import): boolean {
  if (isFileRead(specifier)) return false
  const rule = ruleOfPath(specifier)
  if (rule?.kind === 'uniform') return true
  return (
    rule?.kind === 'split' &&
    names !== undefined &&
    names.some((name) => resolveName(specifier, name) !== undefined)
  )
}

/** Whether a file of the app imports a module of an old package that the step moves. */
export function importsMovedModule(path: string, text: string): boolean {
  if (!isSourceFile(path) || !OLD_PACKAGES.some((name) => text.includes(name))) return false
  const ast = parseSource(path, text)
  if (!ast) return false
  let isFound = false
  walk(ast.program, (node) => {
    const found = importOf(node)
    if (found && isMoved(found)) isFound = true
    return !isFound
  })
  return isFound
}

/** Whether any file of the app imports a module of an old package that the step moves. */
export const isPending = (app: AppFiles): boolean =>
  app.listFiles().some((path) => importsMovedModule(path, app.readFile(path) ?? ''))
