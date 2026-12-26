import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./Button` is `src/Button/index.ts`, built to `dist/Button.*`, and `.` is `index`. The source-only
// `./utils/test/*` helpers of the stories are not published, so they are not built.
const { exports, publishConfig } = JSON.parse(
  readFileSync(fileURLToPath(new URL('package.json', import.meta.url)), 'utf8')
) as { exports: Record<string, string>; publishConfig: { exports: Record<string, unknown> } }

// A `'use client'` directive of a module that is not an entry is dropped by the bundler, and an
// app's bundler needs it on the first line of the file that holds the code. A chunk made of a module
// that has the directive gets it back, and so does the entry file of a folder that holds such a
// module (an entry that only re-exports a shared chunk): a file is client code or it is not, and
// the source keeps the fact in one place, the first line of a module.
const clientModules = new Set<string>()
const posix = (id: string) => id.replaceAll('\\', '/')
const hasClientModule = (folder: string) => [...clientModules].some((id) => id.startsWith(folder))

// An entry that re-exports a folder of `@gild-ui/react-core` (`FormControl`) is client when that folder
// holds a client module, as an entry of a folder of this package is: the folders of react-core's
// client modules, read from its sources.
const directive = /^\s*(?:\/\*[\s\S]*?\*\/\s*)?['"]use client['"]/
const coreSrc = posix(fileURLToPath(new URL('../react-core/src/', import.meta.url)))
const coreClientFolders = (readdirSync(coreSrc, { recursive: true }) as string[])
  .map((file) => `${coreSrc}${posix(file)}`)
  .filter((file) => /\.tsx?$/.test(file) && directive.test(readFileSync(file, 'utf8')))
  .map((file) => `${posix(dirname(file))}/`)
const reexportsCoreClient = (index: string) =>
  [...readFileSync(index, 'utf8').matchAll(/from '@gild-ui\/react-core\/([^']+)'/g)].some(
    ([, module]) => coreClientFolders.some((folder) => `${coreSrc}${module}/`.startsWith(folder))
  )
const keepUseClient = {
  name: 'keep-use-client',
  transform: {
    filter: { code: /^\s*(?:\/\*[\s\S]*?\*\/\s*)?['"]use client['"]/ },
    handler(_code: string, id: string) {
      clientModules.add(posix(id))
      return null
    },
  },
  renderChunk(
    code: string,
    chunk: { moduleIds: string[]; facadeModuleId: string | null; name: string }
  ) {
    const index = chunk.facadeModuleId && posix(chunk.facadeModuleId)
    const isClient =
      chunk.moduleIds.some((id) => clientModules.has(posix(id))) ||
      (chunk.name !== 'index' &&
        index?.endsWith('/index.ts') === true &&
        (hasClientModule(index.slice(0, index.lastIndexOf('/') + 1)) || reexportsCoreClient(index)))
    // An entry that is itself a client module keeps its own directive.
    const isOwn = index ? clientModules.has(index) : false
    return isClient && !isOwn && !code.startsWith('"use client"') ? `"use client";\n${code}` : null
  },
}

// `@gild-ui/shared` names the engine's core (`@umber-style/core`), which this package does not depend
// on: it reaches the core through the React binding, which re-exports the same names. The core stays
// external, and once built the code and the declarations import it from the binding, so neither names
// a package an app may not have. (The declarations of the CommonJS build pass no plugin, so the built
// files are rewritten.)
const core = '"@umber-style/core"'
const coreThroughBinding = ({
  chunks,
}: {
  chunks: ReadonlyArray<{ outDir: string; fileName: string }>
}) => {
  for (const { outDir, fileName } of chunks) {
    const path = join(outDir, fileName)
    const code = readFileSync(path, 'utf8')
    if (code.includes(core)) writeFileSync(path, code.replaceAll(core, '"@umber-style/react"'))
  }
}

export default defineConfig({
  // `CacheProvider` is the one client module a server-capable entry (`engine`) re-exports: as an
  // entry of its own it stays a chunk with the directive, and the `engine` entry file has none.
  entry: {
    ...Object.fromEntries(
      Object.entries(exports)
        .filter(([subpath]) => subpath in publishConfig.exports)
        .map(([subpath, file]) => [subpath === '.' ? 'index' : subpath.slice(2), file])
    ),
    CacheProvider: 'src/theme/CacheProvider.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  // `@gild-ui/shared` and `@gild-ui/react-core` are dependencies: the code imports them by name. Their
  // types are compiled into the declarations, `theme.components` typed by this package's map
  // (`#theme-components` below).
  deps: {
    neverBundle: ['@umber-style/core'],
    dts: { alwaysBundle: [/^@gild-ui\/(?:shared|react-core)/], neverBundle: ['@umber-style/core'] },
  },
  // The theme types of `@gild-ui/shared` type `theme.components` by the map `#theme-components`: in
  // this build, the components of this package (as `paths` of `tsconfig.json` says for the checker).
  alias: {
    '#theme-components': fileURLToPath(
      new URL('../react-core/src/theme/components.ts', import.meta.url)
    ),
  },
  plugins: [keepUseClient],
  hooks: { 'build:done': coreThroughBinding },
  // The plugin above keeps the directives, so the bundler's warning about them says nothing new.
  inputOptions: {
    onLog(level, log, defaultHandler) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') defaultHandler(level, log)
    },
  },
})
