import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { pathsOf, type ImportTarget } from './importAliases'

/** One guard of the layers of the packages, and what breaks it: one line each. */
export interface LayerCheck {
  name: string
  problems: string[]
}

/** The file names whose text is code: sources, tests, configuration and built files. */
const CODE = /\.(?:[cm]?[jt]sx?|vue)$/

/**
 * What names a module in code: an import, an export, `import()`, `require()` and a mock; and a
 * declaration, `declare module` and a type reference. Two expressions, each simple enough to read.
 */
const SPECIFIERS = [
  /\b(?:from|import(?:\s*\()?|require\(|mock\()\s*['"]([^'"]+)['"]/g,
  /(?:\bdeclare\s+module\s+|<reference\s+types=)['"]([^'"]+)['"]/g,
]

/** The modules `text` names, in the order they appear. */
export const specifiersOf = (text: string): string[] =>
  SPECIFIERS.flatMap((form) => [...text.matchAll(form)])
    .toSorted((a, b) => a.index - b.index)
    .map(([, specifier]) => specifier)

/** The code files under `dir`, at any depth, without `node_modules`, `coverage` and the folders in `skip`. */
export const codeFiles = (dir: string, skip: readonly string[] = []): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name)
        if (!entry.isDirectory()) return CODE.test(entry.name) ? [path] : []
        return ['node_modules', 'coverage', ...skip].includes(entry.name)
          ? []
          : codeFiles(path, skip)
      })
    : []

/** `path` relative to `base` with `/`, or `undefined` when it is not inside `base`. */
const inside = (base: string, path: string): string | undefined => {
  const from = relative(base, path)
  return from === '..' || from.startsWith(`..${sep}`) || isAbsolute(from)
    ? undefined
    : from.split(sep).join('/')
}

/** A tsconfig.json: its folder and its `paths`. */
interface Tsconfig {
  dir: string
  paths: Record<string, string[]>
}

const tsconfigs = new Map<string, Tsconfig | undefined>()

/** The tsconfig.json nearest to `dir`, in it or a folder above it, or `undefined` when there is none. */
const tsconfigOf = (dir: string): Tsconfig | undefined => {
  if (!tsconfigs.has(dir)) {
    const file = join(dir, 'tsconfig.json')
    const parent = dirname(dir)
    let found: Tsconfig | undefined
    if (existsSync(file)) {
      found = { dir, paths: pathsOf(readFileSync(file, 'utf8')) }
    } else if (parent !== dir) found = tsconfigOf(parent)
    tsconfigs.set(dir, found)
  }
  return tsconfigs.get(dir)
}

/** A package.json: its folder and its `imports`. */
interface PackageImports {
  dir: string
  imports: Record<string, ImportTarget>
}

const packageJsons = new Map<string, PackageImports | undefined>()

/** The package.json nearest to `dir`, in it or a folder above it, or `undefined` when there is none. */
const packageJsonOf = (dir: string): PackageImports | undefined => {
  if (!packageJsons.has(dir)) {
    const file = join(dir, 'package.json')
    const parent = dirname(dir)
    let found: PackageImports | undefined
    if (existsSync(file)) {
      const { imports } = JSON.parse(readFileSync(file, 'utf8')) as {
        imports?: Record<string, ImportTarget>
      }
      found = { dir, imports: imports ?? {} }
    } else if (parent !== dir) found = packageJsonOf(parent)
    packageJsons.set(dir, found)
  }
  return packageJsons.get(dir)
}

/** Every path a target lists, in order: each of a list, and each condition's. */
const targetPaths = (target: ImportTarget): string[] => {
  if (target === null) return []
  if (typeof target === 'string') return [target]
  return (Array.isArray(target) ? target : Object.values(target)).flatMap(targetPaths)
}

/** The entry of `map` that `specifier` matches (a name, or a `prefix*`), and what its `*` stands for. */
const matchOf = <T>(map: Record<string, T>, specifier: string): [T, string] | undefined => {
  for (const [pattern, value] of Object.entries(map)) {
    if (pattern === specifier) return [value, '']
    const prefix = pattern.slice(0, -1)
    if (pattern.endsWith('*') && specifier.startsWith(prefix))
      return [value, specifier.slice(prefix.length)]
  }
  return undefined
}

/**
 * The file an alias in `file` points at, as the checker and the bundlers read it, or `undefined` when
 * it names none. An alias starts with `#` (the `imports` skill): it is read from the `paths` of the
 * tsconfig.json nearest to it (`#contract/*`, `#overrides`), as tsc reads it, else from the `imports` of
 * the nearest package.json (`#src/*`, `#root/*`). Of the paths an `imports` entry lists (one per
 * extension for the checker, one for the bundlers), the first that exists, named as a relative import
 * names it: without its extension, and a folder's `index` by the folder.
 */
export const aliasTarget = (file: string, specifier: string): string | undefined => {
  if (!specifier.startsWith('#')) return undefined
  const config = tsconfigOf(dirname(file))
  const path = config === undefined ? undefined : matchOf(config.paths, specifier)
  if (config !== undefined && path !== undefined) {
    const [[target], star] = path
    return resolve(config.dir, target.replace('*', star))
  }
  const pkg = packageJsonOf(dirname(file))
  const entry = pkg === undefined ? undefined : matchOf(pkg.imports, specifier)
  if (pkg === undefined || entry === undefined) return undefined
  const [target, star] = entry
  const paths = targetPaths(target).map((each) => resolve(pkg.dir, each.replace('*', star)))
  const found = paths.find((candidate) => existsSync(candidate)) ?? paths.at(0)
  return found?.replace(/(?:[\\/]index)?\.[cm]?[jt]sx?$/, '')
}

/** Each module a file names, with the file it points at when it is a relative path or an alias. */
const importsOf = (file: string) =>
  specifiersOf(readFileSync(file, 'utf8')).map((specifier) => ({
    specifier,
    target: specifier.startsWith('.')
      ? resolve(dirname(file), specifier)
      : aliasTarget(file, specifier),
  }))

/** The modules of a framework, or of a binding of the engine for one (the scoped package's or the umbrella's). */
const FRAMEWORK =
  /^(?:react|react-dom|react-native|vue|@umber-style\/(?:react|react-native|vue)|umber-style\/(?:react|react-hybrid|react-native|vue))(?:\/|$)/

/** What names React for the Vue package: React, its types, the React packages of the family and the engine's binding. */
const REACT =
  /^(?:react|react-dom|@types\/react(?:-dom)?|@gild-ui\/react(?:-[\w-]+)?|@umber-style\/react(?:-native)?)(?:\/|$)/

/**
 * The modules of `@gild-ui/react-core` that `packages/react-hybrid` may import at run time, by path
 * without the extension: React hooks and contexts that touch no DOM, no engine and no styling module,
 * which the hybrid's native build can carry (`hybridReactImports` holds each to it, and all it imports).
 * Besides them, the hybrid takes the `<Name>.types` of every component, type-only. A new one is a
 * decision, written here.
 */
export const HYBRID_REACT_IMPORTS: readonly string[] = [
  // NumberInput's state, its parse and its steps: React and the shared logic alone (2026-12-08).
  'NumberInput/hooks/useNumberInput',
  // The items of a pagination, from its count and its page: React and the shared logic alone (2026-12-08).
  'Pagination/hooks/usePagination',
  // A table's rows from its data, its sort, its selection and its pages: React and the shared logic alone,
  // exported as they are, so a table's state is the same on every platform (2026-12-08).
  'Table/TableControl/TableControl',
  'Table/hooks/useTablePagination',
  'Table/hooks/useTableSelection',
  'Table/hooks/useTableSort',
]

/** The React code the React packages share, which the hybrid takes by name (`@gild-ui/react-core/<module>`). */
const REACT_CORE = '@gild-ui/react-core/'

/** The React package by its name, which the package it builds on may not name. */
const REACT_PACKAGE = /^@gild-ui\/react(?:\/|$)/

/** The packages whose React may not name React: their sources, tests, configuration, built files and manifest. */
export const WITHOUT_REACT: readonly string[] = ['vue', 'vue-markdown']

/** `@gild-ui/shared` imports no framework, no binding of the engine and no file outside itself. */
export const sharedIsNeutral = (packagesDir: string): LayerCheck => {
  const shared = join(packagesDir, 'shared')
  return {
    name: 'shared-is-neutral',
    problems: codeFiles(join(shared, 'src')).flatMap((file) =>
      importsOf(file)
        .filter(({ specifier, target }) =>
          target ? inside(shared, target) === undefined : FRAMEWORK.test(specifier)
        )
        .map(({ specifier }) => `${inside(packagesDir, file)} imports ${specifier}`)
    ),
  }
}

/** A package of `WITHOUT_REACT` names no React: in its code, built or not, and in its manifest. */
export const withoutReact = (packagesDir: string): LayerCheck => ({
  name: 'vue-without-react',
  problems: WITHOUT_REACT.flatMap((name) => {
    const dir = join(packagesDir, name)
    const reactDirs = readdirSync(packagesDir).filter((other) => /^react(?:-|$)/.test(other))
    const inCode = codeFiles(dir).flatMap((file) =>
      importsOf(file)
        .filter(({ specifier, target }) =>
          target
            ? reactDirs.some((other) => inside(join(packagesDir, other), target) !== undefined)
            : REACT.test(specifier)
        )
        .map(({ specifier }) => `${inside(packagesDir, file)} imports ${specifier}`)
    )
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as Record<
      string,
      unknown
    >
    const inManifest = [
      'dependencies',
      'devDependencies',
      'peerDependencies',
      'optionalDependencies',
    ].flatMap((field) =>
      Object.keys((manifest[field] as Record<string, string> | undefined) ?? {})
        .filter((dependency) => REACT.test(dependency))
        .map((dependency) => `${name}/package.json has ${dependency} in ${field}`)
    )
    return [...inCode, ...inManifest]
  }),
})

/**
 * No package imports the sources of `@gild-ui/react` (`packages/react/src`): the code the React packages
 * share is `@gild-ui/react-core`'s, which they import by name, and which names no `@gild-ui/react`.
 * The hybrid imports of it at run time only the modules of `HYBRID_REACT_IMPORTS` (and the
 * `<Name>.types` of a component, type-only). No package imports the files of `@gild-ui/react-markdown`
 * (the markdown of the other platforms takes the parsing from `@gild-ui/shared`). Built files are not
 * read, nor this package, whose tests write such imports as the data they check.
 */
export const reactSources = (packagesDir: string): LayerCheck => {
  const reactSrc = join(packagesDir, 'react', 'src')
  const reactMarkdown = join(packagesDir, 'react-markdown')
  const allowed = (
    name: string,
    specifier: string,
    target: string | undefined,
    isTypeOnly: boolean
  ): boolean => {
    if (target !== undefined) {
      if (inside(reactSrc, target) !== undefined) return false
      return inside(reactMarkdown, target) === undefined || name === 'react-markdown'
    }
    if (name === 'react-core') return !REACT_PACKAGE.test(specifier)
    if (name !== 'react-hybrid' || !specifier.startsWith(REACT_CORE)) return true
    const module = specifier.slice(REACT_CORE.length)
    return HYBRID_REACT_IMPORTS.includes(module) || (isTypeOnly && module.endsWith('.types'))
  }
  return {
    name: 'react-sources',
    problems: readdirSync(packagesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !['react', 'contract'].includes(entry.name))
      .flatMap(({ name }) =>
        codeFiles(join(packagesDir, name), ['dist']).flatMap((file) => {
          const typeOnly = typeOnlyOf(readFileSync(file, 'utf8'))
          return importsOf(file)
            .filter(
              ({ specifier, target }) => !allowed(name, specifier, target, typeOnly.has(specifier))
            )
            .map(({ specifier }) => `${inside(packagesDir, file)} imports ${specifier}`)
        })
      ),
  }
}

/**
 * The statements that name a module for its types alone, `import type` and `export type`: of a list
 * (`{ A, B }`), and of the whole module (`* as types`, `*`) or one name.
 */
const TYPE_ONLY = [
  /\b(?:import|export)\s+type\s+\{[^}]*\}\s+from\s*['"]([^'"]+)['"]/g,
  /\b(?:import|export)\s+type\s+(?:\*\s+as\s+\w+|\*|\w+)\s+from\s*['"]([^'"]+)['"]/g,
]

/** The modules `text` names for their types alone: in a type-only statement, and in no other. */
export const typeOnlyOf = (text: string): Set<string> => {
  const typed = TYPE_ONLY.flatMap((statement) =>
    [...text.matchAll(statement)].map(([, specifier]) => specifier)
  )
  const count = (list: string[], specifier: string) =>
    list.filter((name) => name === specifier).length
  const all = specifiersOf(text)
  return new Set(typed.filter((specifier) => count(typed, specifier) === count(all, specifier)))
}

/** What a module the hybrid runs may not reach: the DOM's packages, the engine, and the web's styling. */
const DOM_OR_ENGINE = /^(?:(?:react-dom|umber-style)(?:\/|$)|@umber-style\/)/
const WEB_STYLING = /^(?:styleEngine|style\/.*)$/
const BROWSER_GLOBAL = /\b(?:document|window)\b/

/** The file a module path of `packages/react-core/src` names: itself with an extension, or its `index`. */
const fileOf = (path: string): string | undefined =>
  ['.ts', '.tsx', '/index.ts', '/index.tsx']
    .map((ending) => `${path}${ending}`)
    .find((file) => existsSync(file))

/**
 * Each module of `HYBRID_REACT_IMPORTS` (in `allowed`, for the tests), and everything it imports at run
 * time, reaches no DOM and no engine: no `react-dom`, no `document` or `window`, no `styleEngine` or
 * `style/*` of `@gild-ui/react-core`, no package of the engine. Otherwise a binding would end up in the
 * hybrid's builds.
 */
export const hybridReactImports = (
  packagesDir: string,
  allowed: readonly string[] = HYBRID_REACT_IMPORTS
): LayerCheck => {
  const coreSrc = join(packagesDir, 'react-core', 'src')
  const seen = new Set<string>()
  const problemsOf = (module: string): string[] => {
    const file = fileOf(join(coreSrc, module))
    if (file === undefined) return [`react-core/src/${module} is not a module`]
    if (seen.has(file)) return []
    seen.add(file)
    const text = readFileSync(file, 'utf8')
    const typeOnly = typeOnlyOf(text)
    const own = BROWSER_GLOBAL.test(text) ? [`react-core/src/${module} reads the browser`] : []
    return [
      ...own,
      ...importsOf(file)
        .filter(({ specifier }) => !typeOnly.has(specifier))
        .flatMap(({ specifier, target }) => {
          if (target === undefined)
            return DOM_OR_ENGINE.test(specifier)
              ? [`react-core/src/${module} imports ${specifier}`]
              : []
          const reached = inside(coreSrc, target)
          if (reached === undefined || WEB_STYLING.test(reached))
            return [`react-core/src/${module} imports ${specifier}`]
          return problemsOf(reached)
        }),
    ]
  }
  return { name: 'hybrid-react-imports', problems: allowed.flatMap(problemsOf) }
}

/** The file of the hybrid package that may import a file of `@gild-ui/react-native`: the stand-in of `react-native` in its tests. */
const HYBRID_STAND_IN = 'react-native/vitest.react-native'

/** The engine packages any source of the hybrid may import: the platform bindings have rules of their own. */
const HYBRID_SCOPED = /^@umber-style\/(?:rtl|is-prop-valid|motion)(?:\/|$)/

/**
 * The sources of `@gild-ui/react-hybrid` keep each platform to its files: `react-native` and the
 * engine's binding for phones in a `.native` file only, the web's binding and `react-dom` in a web twin
 * only (a file whose `.native` twin exists), the hybrid binding in `src/engine/styleEngine.ts`,
 * `src/engine/bridge.ts` and `src/engine/themeScript.ts` only, the engine's core in `src/engine/themeScript.ts`
 * only, `@umber-style/react-hybrid/testing` in a test only, no other engine package but `@umber-style/rtl`,
 * `@umber-style/is-prop-valid` and `@umber-style/motion`, and no `styled('<tag>')`
 * outside the web twins of `src/base` (a phone has no tags). Nothing of the package imports a file of `@gild-ui/react-native`
 * but its tests' stand-in of `react-native`.
 */
export const hybridSources = (packagesDir: string): LayerCheck => {
  const dir = join(packagesDir, 'react-hybrid')
  const src = join(dir, 'src')
  const reactNative = join(packagesDir, 'react-native')
  const problemsOf = (file: string): string[] => {
    const path = relative(dir, file).split(sep).join('/')
    const isSource = path.startsWith('src/')
    const isNative = /\.native\.tsx?$/.test(path)
    const isWebTwin = !isNative && existsSync(file.replace(/(\.tsx?)$/, '.native$1'))
    const isTest = /\.(?:test|spec)\.tsx?$/.test(path)
    const breaks = (specifier: string, target: string | undefined): boolean => {
      if (target !== undefined) {
        const native = inside(reactNative, target)
        return (
          native !== undefined &&
          `react-native/${native.replace(/\.tsx?$/, '')}` !== HYBRID_STAND_IN
        )
      }
      if (!isSource) return false
      if (/^(?:react-native|@umber-style\/react-native)(?:\/|$)/.test(specifier)) return !isNative
      if (/^(?:react-dom|@umber-style\/react)(?:\/|$)/.test(specifier)) return !isWebTwin
      if (specifier === '@umber-style/react-hybrid')
        return ![
          'src/engine/styleEngine.ts',
          'src/engine/bridge.ts',
          'src/engine/themeScript.ts',
        ].includes(path)
      if (specifier === '@umber-style/core') return path !== 'src/engine/themeScript.ts'
      if (specifier === '@umber-style/react-hybrid/testing') return !isTest
      return (
        /^(?:umber-style(?:\/|$)|@umber-style\/)/.test(specifier) && !HYBRID_SCOPED.test(specifier)
      )
    }
    const imports = importsOf(file)
      .filter(({ specifier, target }) => breaks(specifier, target))
      .map(({ specifier }) => `${path} imports ${specifier}`)
    const tags =
      isSource && !isTest && !(isWebTwin && path.startsWith('src/base/'))
        ? [...readFileSync(file, 'utf8').matchAll(/\bstyled\(\s*['"]([\w-]+)['"]/g)].map(
            ([, tag]) => `${path} styles the tag ${tag}`
          )
        : []
    return [...imports, ...tags]
  }
  return {
    name: 'hybrid-sources',
    problems: existsSync(src) ? codeFiles(dir, ['dist']).flatMap(problemsOf) : [],
  }
}

/** What each build of the hybrid may not import: the other platform's packages. */
const HYBRID_BUILDS = {
  web: /^(?:react-native|@umber-style\/react-native|@umber-style\/is-prop-valid\/react-native)(?:\/|$)/,
  native: /^(?:react-dom|@umber-style\/is-prop-valid\/react)(?:\/|$)|^@umber-style\/react$/,
}

/**
 * The two builds of `@gild-ui/react-hybrid` keep to their platform: `dist/web` imports no
 * `react-native` and nothing of the engine's binding for phones, `dist/native` no `react-dom` and not the
 * web's binding (`@umber-style/react`, `@umber-style/is-prop-valid/react`).
 */
export const hybridBuilds = (packagesDir: string): LayerCheck => ({
  name: 'hybrid-builds',
  problems: (['web', 'native'] as const).flatMap((platform) => {
    const dist = join(packagesDir, 'react-hybrid', 'dist', platform)
    return codeFiles(dist).flatMap((file) =>
      specifiersOf(readFileSync(file, 'utf8'))
        .filter((specifier) => HYBRID_BUILDS[platform].test(specifier))
        .map((specifier) => `${inside(packagesDir, file)} imports ${specifier}`)
    )
  }),
})

/**
 * The published packages of the family that only its own packages import, never an app: their code is
 * installed once, as a dependency of each package that uses it, and their types are compiled into the
 * declarations of each, where the platform's own forms (`#theme-components`) apply.
 */
export const INTERNALS: readonly string[] = ['@gild-ui/shared', '@gild-ui/react-core']

/** A declaration file of `dist`: what the types of an internal package are compiled into. */
const DECLARATION = /\.d\.[cm]?ts$/

/**
 * The built packages take each package of `INTERNALS` as a dependency: their code imports it by name
 * and their `package.json` lists it in `dependencies`; their declarations do not name it, as its
 * types are compiled in; and no built file names the map `#theme-components`.
 */
export const internalsDependency = (packagesDir: string): LayerCheck => ({
  name: 'internals-dependency',
  problems: readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }) => {
      const files = codeFiles(join(packagesDir, name, 'dist'))
      if (!files.length) return []
      const { dependencies = {} } = JSON.parse(
        readFileSync(join(packagesDir, name, 'package.json'), 'utf8')
      ) as { dependencies?: Record<string, string> }
      return files.flatMap((file) => {
        const path = inside(packagesDir, file)
        return specifiersOf(readFileSync(file, 'utf8')).flatMap((specifier) => {
          if (specifier === '#theme-components') return [`${path} imports ${specifier}`]
          const internal = INTERNALS.find(
            (each) => specifier === each || specifier.startsWith(`${each}/`)
          )
          if (internal === undefined) return []
          if (DECLARATION.test(file)) return [`${path} names ${specifier}: compile its types in`]
          return internal in dependencies
            ? []
            : [`${path} imports ${specifier}, not in the dependencies of ${name}`]
        })
      })
    }),
})

/**
 * The packages of a phone, whose builds a bundle of the web runs too: Expo's, over react-native-web,
 * which sets no `react-native` condition.
 */
export const PHONE_PACKAGES: readonly string[] = ['react-native', 'react-native-markdown']

/** A module of the family by its name: the package's folder in `packages/`, and the subpath. */
const FAMILY_MODULE = /^@gild-ui\/([^/]+)(\/.*)?$/

/** Whether a target of `exports` picks a file by the `react-native` condition, at any depth (a list's too). */
const picksByPhone = (target: ImportTarget): boolean =>
  target !== null &&
  typeof target === 'object' &&
  ('react-native' in target || Object.values(target).some(picksByPhone))

/**
 * The built code of each package of `PHONE_PACKAGES` reaches a package of the family by an entry it
 * publishes with no `react-native` condition: a bundle of the web sets none, and would take the web's
 * build of `@gild-ui/react-core/<entry>`, whose phone's build is `@gild-ui/react-core/native/<entry>`.
 */
export const phoneBuilds = (packagesDir: string): LayerCheck => ({
  name: 'phone-builds',
  problems: PHONE_PACKAGES.flatMap((name) =>
    codeFiles(join(packagesDir, name, 'dist'))
      .filter((file) => !DECLARATION.test(file))
      .flatMap((file) => {
        const path = inside(packagesDir, file)
        return specifiersOf(readFileSync(file, 'utf8')).flatMap((specifier) => {
          const module = FAMILY_MODULE.exec(specifier)
          if (module === null) return []
          const [, folder, subpath = ''] = module
          const manifest = join(packagesDir, folder, 'package.json')
          if (!existsSync(manifest))
            return [`${path} imports ${specifier}, not a package of packages/`]
          const { exports = {}, publishConfig } = JSON.parse(readFileSync(manifest, 'utf8')) as {
            exports?: Record<string, ImportTarget>
            publishConfig?: { exports?: Record<string, ImportTarget> }
          }
          const entry = matchOf(publishConfig?.exports ?? exports, `.${subpath}`)
          if (entry === undefined || entry[0] === null)
            return [`${path} imports ${specifier}, which is not published`]
          return picksByPhone(entry[0])
            ? [
                `${path} imports ${specifier}, which a bundle of the web resolves to the web's build`,
              ]
            : []
        })
      })
  ),
})

/** The packages that add `theme.syntax` to the theme, each by loading the core's declaration of it. */
export const MARKDOWN_PACKAGES: readonly string[] = [
  'react-markdown',
  'react-native-markdown',
  'vue-markdown',
]

/** The entry of the core that declares `ThemeSyntax` and adds `syntax?` to its `ThemeShape`. */
const SYNTAX_ENTRY = '@gild-ui/core/syntax'

/** A declaration of the interface `ThemeSyntax`. */
const SYNTAX_INTERFACE = /\binterface\s+ThemeSyntax\b/

/** A block that adds to the theme of the core or of a platform: the file every entry of a package loads. */
const THEME_AUGMENTATION =
  /\bdeclare\s+module\s+['"]@gild-ui\/(?:core\/internal|react|react-native|vue)['"]/

/**
 * `ThemeSyntax` is declared once, by the core (`@gild-ui/core/syntax`): no built declaration of another
 * package declares the interface, so two markdown packages in one app cannot disagree on it. And each
 * declaration of a package of `MARKDOWN_PACKAGES` that adds to the theme - the file every entry of it
 * loads - imports that entry, in the CommonJS build as in the ESM one, so any entry types `theme.syntax`.
 */
export const oneThemeSyntax = (packagesDir: string): LayerCheck => ({
  name: 'one-theme-syntax',
  problems: readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'core')
    .flatMap(({ name }) =>
      codeFiles(join(packagesDir, name, 'dist'))
        .filter((file) => DECLARATION.test(file))
        .flatMap((file) => {
          const text = readFileSync(file, 'utf8')
          const path = inside(packagesDir, file)
          const copy = SYNTAX_INTERFACE.test(text)
            ? [`${path} declares ThemeSyntax: import it from ${SYNTAX_ENTRY}`]
            : []
          const unloaded =
            MARKDOWN_PACKAGES.includes(name) &&
            THEME_AUGMENTATION.test(text) &&
            !specifiersOf(text).includes(SYNTAX_ENTRY)
              ? [`${path} adds to the theme and does not import ${SYNTAX_ENTRY}`]
              : []
          return [...copy, ...unloaded]
        })
    ),
})

/** The modules only a server may load: Node's async context, and the engine's render with the cookies of a request, which uses it. */
const SERVER_MODULES = /^(?:node:)?async_hooks$|^@umber-style\/server\/request$/

/** A test file: it runs in Node, and is in no build. */
const TEST_FILE = /\.(?:test|spec)\.[cm]?[jt]sx?$/

/** A path as a relative import names it: without its extension (a declaration's too), and a folder's `index` by the folder. */
const stemOf = (path: string): string => path.replace(/(?:[\\/]index)?(?:\.d)?\.[cm]?[jt]sx?$/, '')

/** Whether a target of the published `exports` closes its entry to a browser build (`browser: null`). */
const closedToBrowser = (target: ImportTarget): boolean =>
  target !== null &&
  typeof target === 'object' &&
  !Array.isArray(target) &&
  'browser' in target &&
  target.browser === null

/**
 * A module that only a server may load (`SERVER_MODULES`) is named by no file of a package but the module
 * of an entry its published `exports` close to a browser build (`browser: null`, as `@gild-ui/react/server`
 * and `@gild-ui/vue/server`), in the sources and in `dist`, and no other file imports such an entry's
 * module. So no entry that a browser bundle loads reaches `node:async_hooks`. Tests are left out.
 */
export const serverOnly = (packagesDir: string): LayerCheck => ({
  name: 'server-only',
  problems: readdirSync(packagesDir, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && existsSync(join(packagesDir, entry.name, 'package.json'))
    )
    .flatMap(({ name }) => {
      const dir = join(packagesDir, name)
      const { exports = {}, publishConfig } = JSON.parse(
        readFileSync(join(dir, 'package.json'), 'utf8')
      ) as {
        exports?: Record<string, ImportTarget>
        publishConfig?: { exports?: Record<string, ImportTarget> }
      }
      const published = publishConfig?.exports ?? {}
      const serverFiles = new Set(
        Object.keys(published)
          .filter((subpath) => closedToBrowser(published[subpath]))
          .flatMap((subpath) => [
            ...targetPaths(exports[subpath] ?? null),
            ...targetPaths(published[subpath]),
          ])
          .map((path) => stemOf(resolve(dir, path)))
      )
      return [...codeFiles(join(dir, 'src')), ...codeFiles(join(dir, 'dist'))]
        .filter((file) => !TEST_FILE.test(file) && !serverFiles.has(stemOf(resolve(file))))
        .flatMap((file) => {
          const path = inside(packagesDir, file)
          return importsOf(file).flatMap(({ specifier, target }) => {
            if (SERVER_MODULES.test(specifier))
              return [
                `${path} imports ${specifier}, which only a server may load: import it in an entry closed to the browser`,
              ]
            return target !== undefined && serverFiles.has(stemOf(target))
              ? [`${path} imports ${specifier}, an entry closed to the browser`]
              : []
          })
        })
    }),
})

/** Every guard of the layers, over the packages in `packagesDir`. */
export const checkLayers = (packagesDir: string): LayerCheck[] => [
  sharedIsNeutral(packagesDir),
  withoutReact(packagesDir),
  reactSources(packagesDir),
  internalsDependency(packagesDir),
  hybridReactImports(packagesDir),
  hybridSources(packagesDir),
  hybridBuilds(packagesDir),
  phoneBuilds(packagesDir),
  oneThemeSyntax(packagesDir),
  serverOnly(packagesDir),
]
