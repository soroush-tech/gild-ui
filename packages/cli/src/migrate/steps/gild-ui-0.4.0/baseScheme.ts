// The scheme of a theme of the app a theme is built on (SCHEME-001): a theme of its own file, bound by
// `const` to a call of a theme function, or one it imports from a file of the app by a relative path,
// followed to its `colorScheme` literal or to `lightTheme` or `darkTheme`. What cannot be followed - a
// call result, a module of a package or an alias, a file that is not there or does not parse, a
// `colorScheme` that is not a literal, a theme whose keys a spread may set - has no scheme, so it is
// never reported.
import type { Expression, Node, ObjectExpression, Program } from '@babel/types'
import { resolveRelative } from '../gild-ui-0.1.0/register'
import { nameOfKey, parseSource } from '../gild-ui-0.1.0/source'
import { colorSchemeOf, propertyOf, type Scheme } from '../gild-ui-0.3.0/skeleton'
import { readBases, type BaseName } from './palette'
import { readImports } from './scales'
import { valueImports } from './tab'

const SCHEME_OF: Record<BaseName, Scheme> = { lightTheme: 'light', darkTheme: 'dark' }

/** A theme's scheme, and how it is known: `its colorScheme is 'light'`, `it is built on lightTheme`. */
export interface Resolved {
  scheme: Scheme
  how: string
}

/** A source file of the app, parsed: its program, the themes of Gild UI it imports and its theme functions. */
export interface Module {
  path: string
  program: Program
  bases: Map<string, BaseName>
  themes: Map<string, string>
}

/** The scheme of an object of overrides: its own `colorScheme` literal; `null` when another value or a spread may set it. */
function ownScheme(theme: ObjectExpression): Resolved | null | undefined {
  const scheme = colorSchemeOf(theme)
  if (scheme !== undefined) return { scheme, how: `its colorScheme is '${scheme}'` }
  if (propertyOf(theme, 'colorScheme')) return null
  return theme.properties.some((member) => member.type === 'SpreadElement') ? null : undefined
}

/** The expression `name` is bound to by a `const` of the file's top level, exported or not. */
function boundTo(program: Program, name: string): Expression | null | undefined {
  for (const statement of program.body) {
    const declaration =
      statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
    if (declaration?.type !== 'VariableDeclaration' || declaration.kind !== 'const') continue
    for (const { id, init } of declaration.declarations) {
      if (id.type === 'Identifier' && id.name === name) return init
    }
  }
  return undefined
}

/** The local name a file exports as `name`: `export const name`, `export { local as name }`. */
function exportedAs(program: Program, name: string | undefined): string | undefined {
  for (const statement of program.body) {
    if (statement.type !== 'ExportNamedDeclaration' || statement.source) continue
    const { declaration, specifiers } = statement
    if (declaration?.type === 'VariableDeclaration') {
      const ids = declaration.declarations.map(({ id }) => id)
      if (ids.some((id) => id.type === 'Identifier' && id.name === name)) return name
    }
    for (const specifier of specifiers) {
      // With no module, every specifier is `local as exported`.
      if (specifier.type === 'ExportSpecifier' && nameOfKey(specifier.exported) === name)
        return nameOfKey(specifier.local)
    }
  }
  return undefined
}

/** Follows the themes of the app, over the files as the step leaves them; each file parsed once. */
export class BaseSchemes {
  private readonly modules = new Map<string, Module | undefined>()

  constructor(
    private readonly files: ReadonlySet<string>,
    private readonly read: (path: string) => string | undefined
  ) {}

  /** The source file at `path`, parsed; `undefined` when it is not there or does not parse. */
  module(path: string): Module | undefined {
    if (this.modules.has(path)) return this.modules.get(path)
    const text = this.read(path)
    const program = text === undefined ? undefined : parseSource(path, text)?.program
    const module = program && {
      path,
      program,
      bases: readBases(program.body),
      themes: readImports(program.body).themes,
    }
    this.modules.set(path, module)
    return module
  }

  /** The scheme of the theme of the app `name` names in `module`; `undefined` when it cannot be followed. */
  ofName(module: Module, name: string, seen = new Set<string>()): Resolved | undefined {
    const key = `${module.path}#${name}`
    if (seen.has(key)) return undefined
    seen.add(key)
    const gild = module.bases.get(name)
    if (gild !== undefined) return { scheme: SCHEME_OF[gild], how: `it is built on ${gild}` }
    const bound = boundTo(module.program, name)
    if (bound) return this.ofNode(module, bound, seen)
    const imported = module.program.body.flatMap(valueImports).find(({ local }) => local === name)
    if (!imported?.module.startsWith('.')) return undefined
    const path = resolveRelative(this.files, module.path, imported.module)
    const from = path === undefined ? undefined : this.module(path)
    if (from === undefined) return undefined
    const local = exportedAs(from.program, imported.imported)
    return local === undefined ? undefined : this.ofName(from, local, seen)
  }

  /** The scheme of a theme written as `node`: a name, a call of a theme function, a literal object. */
  private ofNode(module: Module, node: Node, seen: Set<string>): Resolved | undefined {
    if (node.type === 'Identifier') return this.ofName(module, node.name, seen)
    if (node.type === 'ObjectExpression') {
      // Its own colorScheme, else the theme it spreads last.
      if (propertyOf(node, 'colorScheme')) return ownScheme(node) ?? undefined
      const spread = node.properties.findLast((member) => member.type === 'SpreadElement')
      return spread && this.ofNode(module, spread.argument, seen)
    }
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return undefined
    const imported = module.themes.get(node.callee.name)
    const [first, ...overrides] = node.arguments
    if (imported === 'defineTheme' && first) return this.ofNode(module, first, seen)
    if (imported !== 'createTheme' || !first) return undefined
    // createTheme merges its overrides in order: the last that says the scheme says it.
    for (const override of overrides.toReversed()) {
      if (override.type !== 'ObjectExpression') return undefined
      const own = ownScheme(override)
      if (own !== undefined) return own ?? undefined
    }
    return this.ofNode(module, first, seen)
  }
}
