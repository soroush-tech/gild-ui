import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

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

/** Each module a file names, with the file it points at when it is a relative path. */
const importsOf = (file: string) =>
  specifiersOf(readFileSync(file, 'utf8')).map((specifier) => ({
    specifier,
    target: specifier.startsWith('.') ? resolve(dirname(file), specifier) : undefined,
  }))

/** The modules of a framework, or of a binding of the engine for one. */
const FRAMEWORK =
  /^(?:react|react-dom|react-native|vue|@umber-style\/(?:react|react-native|vue))(?:\/|$)/

/** What names React for the Vue package: React, its types, the React packages of the family and the engine's binding. */
const REACT =
  /^(?:react|react-dom|@types\/react(?:-dom)?|@gild-ui\/react(?:-[\w-]+)?|@umber-style\/react(?:-native)?)(?:\/|$)/

/**
 * The modules of `packages/react/src` that `packages/react-native` may import, by path without the
 * extension, besides the types and contexts of every component (`REACT_SHARED`): the web's View, Flex
 * and Typography it compiles, the styling and theme modules its components are written with, and the
 * hooks and transition props its own components share with the web's. A new one is a decision,
 * written here.
 */
export const REACT_NATIVE_IMPORTS: readonly string[] = [
  'Fade/Fade',
  'Flex',
  'FormControl',
  'FormControl/useFormControl',
  'FormHelperText',
  'Grow/Grow',
  'NavTree/NavTree/NavTree',
  'NumberInput/hooks/useHoldRepeat',
  'NumberInput/hooks/useNumberInput',
  'Pagination/hooks/usePagination',
  'Select/hooks/useSelectPopover',
  'Select/utils/getOptionsFromChildren',
  'Slide/Slide',
  'Snackbar/hooks/useAutoHide',
  'Table/TableControl/TableControl',
  'Table/hooks',
  'Table/hooks/useTablePagination',
  'Table/hooks/useTableSelection',
  'Table/hooks/useTableSort',
  'Typography',
  'View',
  'Zoom/Zoom',
  'engine/configure',
  'style/styled',
  'styleEngine',
  'theme/ThemeProvider',
  'theme/hooks/useDefaultProps',
  'utils/useTransition',
]

/**
 * The types and the contexts of a component, at any depth of `packages/react/src`
 * (`Button/Button.types`, `Accordion/Accordion/Accordion.types`, `Form/FormContext`): React Native
 * shares every one, as its components take the web's props, slots and owner state, and its families
 * the web's context.
 */
export const REACT_SHARED = /(?:^|\/)[A-Z]\w*(?:\.types|Context)$/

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
 * No package imports the sources of `@gild-ui/react` (`packages/react/src`) but React Native, and it
 * only the types and contexts of a component (`REACT_SHARED`) and the modules of `REACT_NATIVE_IMPORTS`; no package
 * imports the files of `@gild-ui/react-markdown` (the markdown of the other platforms takes the parsing
 * from `@gild-ui/shared`). Built files are not
 * read, nor this package, whose tests write such imports as the data they check.
 */
export const reactSources = (packagesDir: string): LayerCheck => {
  const reactSrc = join(packagesDir, 'react', 'src')
  const reactMarkdown = join(packagesDir, 'react-markdown')
  const allowed = (name: string, target: string): boolean => {
    const module = inside(reactSrc, target)
    if (module !== undefined) {
      const path = module.replace(/(?:\/index)?\.[cm]?[jt]sx?$/, '')
      return (
        name === 'react-native' && (REACT_NATIVE_IMPORTS.includes(path) || REACT_SHARED.test(path))
      )
    }
    return inside(reactMarkdown, target) === undefined || name === 'react-markdown'
  }
  return {
    name: 'react-sources',
    problems: readdirSync(packagesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !['react', 'contract'].includes(entry.name))
      .flatMap(({ name }) =>
        codeFiles(join(packagesDir, name), ['dist']).flatMap((file) =>
          importsOf(file)
            .filter(({ target }) => target !== undefined && !allowed(name, target))
            .map(({ specifier }) => `${inside(packagesDir, file)} imports ${specifier}`)
        )
      ),
  }
}

/** No built package imports `@gild-ui/shared`, or its map `#theme-components`: they are compiled in. */
export const sharedBundled = (packagesDir: string): LayerCheck => ({
  name: 'shared-bundled',
  problems: readdirSync(packagesDir).flatMap((name) =>
    codeFiles(join(packagesDir, name, 'dist')).flatMap((file) =>
      specifiersOf(readFileSync(file, 'utf8'))
        .filter((specifier) => /^(?:@gild-ui\/shared(?:\/|$)|#theme-components$)/.test(specifier))
        .map((specifier) => `${inside(packagesDir, file)} imports ${specifier}`)
    )
  ),
})

/** Every guard of the layers, over the packages in `packagesDir`. */
export const checkLayers = (packagesDir: string): LayerCheck[] => [
  sharedIsNeutral(packagesDir),
  withoutReact(packagesDir),
  reactSources(packagesDir),
  sharedBundled(packagesDir),
]
