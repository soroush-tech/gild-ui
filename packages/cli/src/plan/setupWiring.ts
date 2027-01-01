// Where an app runs `setup` (the module that configures the engine, once for the whole program,
// and calls `setup()` itself as it loads) before anything renders: the entry of each framework that
// runs first, which imports it before any other module, or a hook of the framework that calls
// `setup()` before the app renders (Vike's `+onCreateGlobalContext`, Next.js's `register()`). Pure
// text work with no parser, as rootEdit.ts: a file that is not the standard shape is never edited,
// its lines are printed for the developer to add. Nothing here overwrites a file.
import { posix } from 'node:path'
import { compareText } from '../compareText'
import { findFramework, getDependency, type PackageJson } from '../detect/detect'
import { compareVersions, readRangeMinimum } from '../migrate/versions'
import { readExtensionStyle, toImportSpecifier } from './importPath'
import { insertFirstImport, isFirstImport, isRootSource } from './rootEdit'

/** What the wiring does, and what it leaves to the developer, by each file's path from the app's root. */
export interface Wiring {
  creates: { path: string; content: string }[]
  edits: { path: string; before: string; after: string }[]
  /** What it cannot edit safely, with the lines to add. */
  manual: { path: string; text: string }[]
}

/** The app as the wiring reads it. */
export interface WiringApp {
  packageJson: PackageJson
  readFile: (path: string) => string | undefined
  listFiles: () => string[]
}

const isSource = (path: string) =>
  /\.[cm]?[jt]sx?$/.test(path) && !/\.(test|spec|stories)\./.test(path)

const isWired = (source: string, specifier: string) =>
  source.includes(`'${specifier}'`) || source.includes(`"${specifier}"`)

const importOf = (specifier: string) => `import { setup } from '${specifier}'`

/** The import that runs the setup module: the module calls `setup()` itself as it loads. */
const runImportOf = (specifier: string) => `import '${specifier}'`

/** Why the import comes first, for a developer who adds it by hand. */
const FIRST =
  'as its first import, before any other: the modules it imports run after it, so the engine is configured before any of them styles'

/**
 * The file with the import that runs the setup module as its first import, so the engine is
 * configured before any module the file imports runs. The file itself when it already imports the
 * module.
 */
export function addSetupImport(source: string, specifier: string): string {
  if (isWired(source, specifier)) return source
  return insertFirstImport(source, runImportOf(specifier))
}

/**
 * What to tell the developer when `source` (the file at `path`) imports the setup module, but not
 * first: the form an earlier init wrote, `setup()` called below the imports, which runs after every
 * module the file imports. `undefined` when it imports it first, or not at all.
 */
export function describeLateSetup(
  path: string,
  source: string,
  specifier: string
): string | undefined {
  if (!isWired(source, specifier) || isFirstImport(source, specifier)) return undefined
  return `${path} imports ${specifier} below other imports, so the modules it imports first run before the engine is configured, and one that styles as it loads (StyleSheet.create at its top) makes setup() throw. Move the import of ${specifier} to the top of the file, as ${runImportOf(specifier)}; once that module calls setup() at its end, the call of setup() below the imports can go.`
}

// `export function name(...) {`, `export async function name(...): void {` and
// `export const name = (...) => {`: the statements of the body come after the brace.
const functionOpening = (name: string) =>
  new RegExp(
    String.raw`export\s+(?:async\s+)?function\s+${name}\s*\([^)]*\)[^{;=]*\{|export\s+const\s+${name}\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*(?::[^=]+?)?=>\s*\{`
  )

/**
 * The file with the import of `setup` and, as the first statement of its exported function `name`,
 * the call. `undefined` when the file has no such function: it is not the standard shape. The file
 * itself when it already imports the module.
 */
export function addSetupToFunction(
  source: string,
  name: string,
  specifier: string
): string | undefined {
  if (isWired(source, specifier)) return source
  const opening = functionOpening(name).exec(source)
  if (!opening) return undefined
  const brace = opening.index + opening[0].length
  const indentation = /\n([ \t]+)\S/.exec(source.slice(brace))?.[1] ?? '  '
  const semicolon = /;[ \t]*(?:\n|$)/.test(source) ? ';' : ''
  const closing = source[brace] === '}' ? '\n' : ''
  const edited = `${source.slice(0, brace)}\n${indentation}setup()${semicolon}${closing}${source.slice(brace)}`
  if (!/^import\b/m.test(source)) return `${importOf(specifier)}\n\n${edited}`
  return insertFirstImport(edited, importOf(specifier))
}

const depth = (path: string) => path.split('/').length

/** The shallowest of some paths, the first by name among equals, or `undefined` for none. */
const shallowest = (paths: string[]): string | undefined =>
  [...paths].sort((a, b) => depth(a) - depth(b) || compareText(a, b))[0]

class Writer {
  readonly wiring: Wiring = { creates: [], edits: [], manual: [] }

  constructor(
    private readonly app: WiringApp,
    readonly setupPath: string
  ) {}

  /** The specifier of the setup module from `path`, in the style of the imports `source` has. */
  specifier(path: string, source = ''): string {
    return toImportSpecifier(path, this.setupPath, readExtensionStyle(source))
  }

  /** The extension of the files it creates: the setup module's own language. */
  get extension(): 'ts' | 'js' {
    return /\.[cm]?tsx?$/.test(this.setupPath) ? 'ts' : 'js'
  }

  get types(): string {
    return this.extension === 'ts' ? ': void' : ''
  }

  create(path: string, content: string): void {
    this.wiring.creates.push({ path, content })
  }

  /**
   * Edits `path` with `change`. When it answers `undefined` the file is not the standard shape:
   * `lines` (with `<specifier>` filled in) go to the developer instead.
   */
  edit(
    path: string,
    change: (source: string, specifier: string) => string | undefined,
    lines: string
  ): void {
    const before = this.app.readFile(path)!
    const specifier = this.specifier(path, before)
    const after = change(before, specifier)
    if (after === undefined) {
      this.wiring.manual.push({ path, text: lines.replaceAll('<specifier>', specifier) })
    } else if (after !== before) {
      this.wiring.edits.push({ path, before, after })
    }
  }

  /**
   * Gives the entry `path` the import that runs the setup module, as its first import. An entry
   * that imports it below other imports, as an earlier init wrote it, is left as it is, with a note
   * on moving it up.
   */
  editEntry(path: string): void {
    const before = this.app.readFile(path)!
    const specifier = this.specifier(path, before)
    const after = addSetupImport(before, specifier)
    if (after !== before) this.wiring.edits.push({ path, before, after })
    const late = describeLateSetup(path, before, specifier)
    if (late) this.manual(path, late)
  }

  manual(path: string, text: string): void {
    this.wiring.manual.push({ path, text })
  }
}

/** Whether the app's Next.js reads `instrumentation-client`: a range or tag it cannot read is taken as recent. */
const hasClientInstrumentation = (packageJson: PackageJson): boolean => {
  const lowest = readRangeMinimum(getDependency(packageJson, 'next')!)
  return lowest === undefined || compareVersions(lowest, CLIENT_INSTRUMENTATION) >= 0
}

const matching = (files: string[], pattern: RegExp) => files.filter((path) => pattern.test(path))

function wireVike(writer: Writer, files: string[]): void {
  const hooks = matching(
    files,
    /(?:^|\/)\+onCreateGlobalContext\.(?:server\.|client\.)?[cm]?[jt]sx?$/
  )
  const hookLines = `\n\nexport function onCreateGlobalContext() {\n  setup()\n}`
  const [hook] = hooks
  if (hook) {
    if (hooks.length > 1 || /\.(?:server|client)\.[^.]+$/.test(hook)) {
      writer.manual(
        hook,
        `The engine is configured once for the whole program, on the server and in the browser, so one +onCreateGlobalContext file with no .server or .client in its name calls setup():\n\n${importOf(writer.specifier(hook))}${hookLines}`
      )
      return
    }
    writer.edit(
      hook,
      (source, specifier) => addSetupToFunction(source, 'onCreateGlobalContext', specifier),
      `Call setup() in onCreateGlobalContext, in ${hook}:\n\n${importOf('<specifier>')}${hookLines}`
    )
    return
  }
  const anchor = shallowest(
    matching(files, /(?:^|\/)\+(?:config|onRenderHtml|onRenderClient)\.[cm]?[jt]sx?$/)
  )
  if (anchor === undefined) {
    writer.manual(
      'package.json',
      `Add a +onCreateGlobalContext.${writer.extension} next to your global Vike files, which calls setup() on the server and in the browser:\n\n${importOf(writer.specifier('src/pages/+onCreateGlobalContext.ts'))}${hookLines}`
    )
    return
  }
  const path = posix.join(posix.dirname(anchor), `+onCreateGlobalContext.${writer.extension}`)
  writer.create(
    path,
    `${importOf(writer.specifier(path))}

// Vike runs this once when the server starts (the development server, the prerender) and once in
// the browser, before any page renders: the engine is configured once for the whole program.
export function onCreateGlobalContext()${writer.types} {
  setup()
}
`
  )
}

// `instrumentation-client` is read from Next.js 15.3 on.
const CLIENT_INSTRUMENTATION = '15.3.0'

/**
 * The folder a Next.js app keeps its routes and its instrumentation in, from the app's root: `src/`
 * when its `app` or `pages` folder is in `src`, else `''`.
 */
export function findNextBase(files: readonly string[]): '' | 'src/' {
  return files.some((path) => /^src\/(?:app|pages)\//.test(path)) ? 'src/' : ''
}

/** Wires `setup()` into `instrumentation.ts` (the server) and `instrumentation-client.ts` (the browser). */
function wireNextInstrumentation(
  writer: Writer,
  files: string[],
  packageJson: PackageJson,
  base: string
): void {
  const [instrumentation] = matching(
    files,
    new RegExp(String.raw`^${base}instrumentation\.[cm]?[jt]s$`)
  )
  if (instrumentation) {
    writer.edit(
      instrumentation,
      (source, specifier) => addSetupToFunction(source, 'register', specifier),
      `Call setup() first in register(), in ${instrumentation}:\n\n${importOf('<specifier>')}\n\nexport function register() {\n  setup()\n}`
    )
  } else {
    const path = `${base}instrumentation.${writer.extension}`
    writer.create(
      path,
      `${importOf(writer.specifier(path))}

/** Next.js calls it once when the server starts (\`next start\`, \`next dev\`). */
export function register()${writer.types} {
  setup()
}
`
    )
  }
  const [client] = matching(
    files,
    new RegExp(String.raw`^${base}instrumentation-client\.[cm]?[jt]s$`)
  )
  if (client) {
    writer.editEntry(client)
  } else if (!hasClientInstrumentation(packageJson)) {
    const providers = runImportOf(writer.specifier(`${base}app/Providers.tsx`))
    writer.manual(
      'package.json',
      `This Next.js version does not run instrumentation-client (15.3 or later does), so the root client component of the app (the one with 'use client' that renders ThemeProvider) imports the setup module, ${FIRST}:

${providers}`
    )
  } else {
    const path = `${base}instrumentation-client.${writer.extension}`
    writer.create(
      path,
      `// Next.js runs this file in the browser before the app hydrates: importing the setup module
// configures the engine.
${runImportOf(writer.specifier(path))}
`
    )
  }
}

function wireNext(writer: Writer, files: string[], packageJson: PackageJson): void {
  const base = findNextBase(files)
  wireNextInstrumentation(writer, files, packageJson, base)
  const [layout] = matching(files, new RegExp(String.raw`^${base}app/layout\.[jt]sx?$`))
  if (layout) {
    writer.editEntry(layout)
  } else {
    const rootLayout = runImportOf(writer.specifier(`${base}app/layout.tsx`))
    writer.manual(
      'package.json',
      `next build prerenders without calling register(), so the module every page loads imports the setup module too, ${FIRST}: the root layout, or with the pages router pages/_app:\n\n${rootLayout}`
    )
  }
}

const ASTRO_INTEGRATION = (
  setupPath: string
) => `// Configures the engine once for the whole program (${setupPath}): in the browser before the
// islands hydrate, and on the server before a page is rendered.
function setupEngine() {
  const run = "import { setup } from '/${setupPath}'; setup()"
  return {
    name: 'setup-engine',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('before-hydration', run)
        injectScript('page-ssr', run)
      },
    },
  }
}`

/** The Astro config with the integration after its imports, and listed first in `integrations`. */
function addAstroIntegration(source: string, setupPath: string): string | undefined {
  if (source.includes('setupEngine')) return source
  const list = /integrations:\s*\[(?:\s*\])?/.exec(source)
  if (!list) return undefined
  const listed = list[0].endsWith(']')
    ? `${list[0].slice(0, list[0].indexOf('[') + 1)}setupEngine()]`
    : `${list[0]}setupEngine(), `
  const edited = source.replace(list[0], listed)
  const lastImport = [...edited.matchAll(/^import[\s\S]*?['"];?[^\S\n]*$/gm)].at(-1)
  if (!lastImport) return `${ASTRO_INTEGRATION(setupPath)}\n\n${edited}`
  const end = lastImport.index + lastImport[0].length
  return `${edited.slice(0, end)}\n\n${ASTRO_INTEGRATION(setupPath)}${edited.slice(end)}`
}

function wireAstro(writer: Writer, files: string[]): void {
  const [config] = matching(files, /^astro\.config\.[cm]?[jt]s$/)
  const lines = `Add this integration to ${config ?? 'astro.config.mjs'}, and list setupEngine() in integrations:\n\n${ASTRO_INTEGRATION(writer.setupPath)}`
  if (config) {
    writer.edit(config, (source) => addAstroIntegration(source, writer.setupPath), lines)
  } else {
    writer.manual('package.json', lines)
  }
}

function wireClient(writer: Writer, files: string[], app: WiringApp): void {
  const roots = files.filter((path) => isSource(path) && isRootSource(app.readFile(path)!))
  if (roots.length === 1) {
    writer.editEntry(roots[0])
  } else {
    const found =
      roots.length === 0
        ? 'No file that starts your app was found.'
        : `More than one file starts your app (${roots.join(', ')}).`
    writer.manual(
      'package.json',
      `${found} Import the setup module in each file that runs first, ${FIRST}:\n\n${runImportOf(writer.specifier('src/main.tsx'))}`
    )
  }
  for (const entry of matching(files, /(?:^|\/)entry-server\.[cm]?[jt]sx?$/)) {
    writer.editEntry(entry)
  }
}

/**
 * Wires `setup` (the module at `setupPath`) into the entries of the framework the app uses: where
 * it runs first, so the engine is configured before anything renders. An entry that exists is
 * edited and one that does not is created; what is not the standard shape is returned with the
 * lines to add.
 */
export function wireSetup(app: WiringApp, setupPath: string): Wiring {
  const writer = new Writer(app, setupPath)
  const files = app.listFiles()
  const framework = findFramework(app.packageJson)?.[0]
  if (framework === 'next') wireNext(writer, files, app.packageJson)
  else if (framework === 'vike') wireVike(writer, files)
  else if (framework === 'astro') wireAstro(writer, files)
  else if (framework) {
    writer.manual(
      'package.json',
      `Import the setup module in each entry of your app that runs first (on the server and in the browser), ${FIRST}:\n\n${runImportOf(writer.specifier('src/entry.ts'))}`
    )
  } else wireClient(writer, files, app)
  return writer.wiring
}

/**
 * Wires `setup` (the module at `setupPath`) into the instrumentation of a Next.js app: `register()` of
 * `instrumentation.ts` on the server, and `instrumentation-client.ts` in the browser, each created
 * when the app has none. The root layout is left to the caller, which edits it as a whole.
 */
export function wireNextEntries(app: WiringApp, setupPath: string): Wiring {
  const writer = new Writer(app, setupPath)
  const files = app.listFiles()
  wireNextInstrumentation(writer, files, app.packageJson, findNextBase(files))
  return writer.wiring
}

// The setup files a test runner config names: Vitest's `setupFiles`, Jest's `setupFiles` and
// `setupFilesAfterEnv` (also written `setupFilesAfterEach`).
const SETUP_FILES = /setupFiles(?:AfterEnv|AfterEach)?\s*:\s*(\[[^\]]*\]|'[^']*'|"[^"]*")/g
const RUNNER_CONFIG = /(?:^|\/)(?:vitest|vite|jest)\.(?:config|workspace)\.[cm]?[jt]s$/
// A setup file by its name, for an app whose config does not say.
const SETUP_FILE_NAME =
  /(?:^|\/)(?:setupTests?|setup-tests|vitest\.setup|jest\.setup)(?:\.[a-z]+)?\.[cm]?[jt]sx?$/
const STORYBOOK_PREVIEW = /(?:^|\/)\.storybook\/preview\.[cm]?[jt]sx?$/

/** The files of the app that every test and every story runs first. */
function findTestEntries(app: WiringApp, files: string[]): string[] {
  const entries = new Set(matching(files, SETUP_FILE_NAME))
  for (const config of matching(files, RUNNER_CONFIG)) {
    for (const [list] of app.readFile(config)!.matchAll(SETUP_FILES)) {
      for (const [, name] of list.matchAll(/['"]([^'"]+)['"]/g)) {
        const path = posix.normalize(
          posix.join(posix.dirname(config), name.replace('<rootDir>/', ''))
        )
        if (files.includes(path) && /\.[cm]?[jt]sx?$/.test(path)) entries.add(path)
      }
    }
  }
  for (const path of matching(files, STORYBOOK_PREVIEW)) entries.add(path)
  return [...entries].sort(compareText)
}

/**
 * Wires `setup` into what runs before the tests and the stories: the setup files the runner config
 * names (or that are named so) and the Storybook preview. A file written with `require` is not
 * edited: the line to add is returned.
 */
export function wireTestEntries(app: WiringApp, setupPath: string): Wiring {
  const writer = new Writer(app, setupPath)
  for (const path of findTestEntries(app, app.listFiles())) {
    const source = app.readFile(path)!
    if (!/^[ \t]*import\s/m.test(source) && /require\(|module\.exports/.test(source)) {
      const specifier = writer.specifier(path, source)
      if (!isWired(source, specifier)) {
        writer.manual(path, `Call setup() first in ${path}:\n\nrequire('${specifier}').setup()`)
      }
    } else {
      writer.editEntry(path)
    }
  }
  return writer.wiring
}
