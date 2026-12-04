// Fails when a built declaration file references a name the emitted types never declare.
//
//   pnpm check:dts     (run by `test:types`, after the build)
//
// tsdown flattens the barrel into a `declare namespace index_d_exports { ... }` whenever a
// component's public props reach for something through it. A namespace cannot carry the
// barrel's `export * from '@soroush.tech/styled-system'` (nor `export type *`), so any name
// arriving only through that star is referenced but never declared. Consumers compile with
// `skipLibCheck`, which turns the dangling reference into `any` instead of an error: style
// props silently vanish from a component's props, and a `Pick<LayoutProps, ...>` of them turns
// required. That shipped in 1.2.0 and 1.3.0.
//
// Components import those types straight from `@soroush.tech/styled-system` now, which leaves
// nothing to route through the namespace. This check keeps it that way without anyone tracking
// what styled-system exports: it re-derives the answer from the build every time.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const distDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const files = readdirSync(distDir).filter((file) => /\.d\.[cm]ts$/.test(file))

const sources = new Map(files.map((file) => [file, readFileSync(join(distDir, file), 'utf8')]))

// Each declaration file is its own module, so a namespace is only in scope where it is declared
// or imported - two files declaring the same name are unrelated. Keep both maps per file rather
// than merging them build-wide, which would let one file's declaration satisfy another's
// reference.
/** Per file: the names each `declare namespace` block in it declares, keyed by namespace. */
const declaredIn = new Map()
/** Per file: the sibling modules it imports, where a namespace it uses may be declared. */
const importsOf = new Map()

for (const [file, source] of sources) {
  const namespaces = new Map()
  for (const [, namespace, body] of source.matchAll(/declare namespace (\w+) \{([^}]*)\}/g)) {
    // `export { A$1 as A, B }` - the exported name is the last token of each entry.
    const names = body
      .split(',')
      .map((entry) => entry.trim().split(/\s+/).pop())
      .filter(Boolean)
    namespaces.set(namespace, new Set([...(namespaces.get(namespace) ?? []), ...names]))
  }
  declaredIn.set(file, namespaces)
  importsOf.set(
    file,
    [...source.matchAll(/from "\.\/([^"]+)"/g)].map(([, specifier]) => specifier)
  )
}

// The declaration file an import specifier resolves to, staying in its own module format:
// `./index-A.mjs` → `index-A.d.mts`, `./index-A.cjs` → `index-A.d.cts`. Accepting either format
// would let a name declared in the CJS build satisfy a reference in the ESM one, or the reverse -
// they are separate modules, and chunks that share a base name (`themes-...`) emit both.
const declarationFor = (specifier) => {
  const declaration = specifier.replace(/\.mjs$/, '.d.mts').replace(/\.cjs$/, '.d.cts')
  return declaredIn.has(declaration) ? [declaration] : []
}

const IDENTIFIER_CHAR = /[\w$]/
const SUFFIX = '_d_exports'

const dangling = new Set()
for (const [file, source] of sources) {
  const scope = [file, ...importsOf.get(file).flatMap(declarationFor)]
  // Anchored on the literal suffix so matching is only ever attempted where it occurs. Leading
  // with a quantifier instead - `([\w$]+)\.` - would retry every shorter run at every position,
  // since the class cannot match the dot it has to find.
  for (const match of source.matchAll(/_d_exports\.([\w$]+)/g)) {
    // The namespace is that suffix plus the identifier characters running back from it.
    let start = match.index
    while (start > 0 && IDENTIFIER_CHAR.test(source[start - 1])) start -= 1
    const namespace = source.slice(start, match.index) + SUFFIX
    const [, name] = match
    const inScope = scope.some((candidate) => declaredIn.get(candidate)?.get(namespace)?.has(name))
    if (!inScope) dangling.add(`${file}: ${namespace}.${name}`)
  }
}

// The engine's types reach an app through its React binding, which exports every one the
// declarations name: a built declaration that names the engine's core module path would break
// where an app installs the binding alone.
const coreReferences = files.filter((file) => /@umber-style\/core/.test(sources.get(file)))
if (coreReferences.length > 0) {
  console.error('Declaration files name the engine core module; import from the React binding:')
  for (const file of coreReferences) console.error(`  - ${file}`)
  process.exit(1)
}

if (dangling.size > 0) {
  console.error('Declaration files reference names the build never declares:')
  for (const reference of [...dangling].sort((a, b) => a.localeCompare(b))) {
    console.error(`  - ${reference}`)
  }
  console.error(
    '\nThese resolve to `any` for consumers instead of erroring. Import the type straight from\n' +
      'the package that declares it rather than through the barrel, then rebuild.'
  )
  process.exit(1)
}

console.log(`No dangling declaration references in ${files.length} files.`)
