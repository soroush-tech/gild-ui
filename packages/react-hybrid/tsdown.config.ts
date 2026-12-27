import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type UserConfig } from 'tsdown'

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./View` is `src/View/index.ts`, built to `dist/<platform>/View.*`, and `.` is `index`.
const { exports } = JSON.parse(
  readFileSync(fileURLToPath(new URL('package.json', import.meta.url)), 'utf8')
) as { exports: Record<string, string> }
const entry = Object.fromEntries(
  Object.entries(exports).map(([subpath, file]) => [
    subpath === '.' ? 'index' : subpath.slice(2),
    file,
  ])
)

// A `'use client'` directive of a module that is not an entry is dropped by the bundler, and an app's
// bundler needs it on the first line of the file that holds the code: a chunk made of a module that has
// the directive gets it back, and so does the entry file of a folder that holds such a module.
const clientModules = new Set<string>()
const posix = (id: string) => id.replaceAll('\\', '/')
const hasClientModule = (folder: string) => [...clientModules].some((id) => id.startsWith(folder))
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
        hasClientModule(index.slice(0, index.lastIndexOf('/') + 1)))
    const isOwn = index ? clientModules.has(index) : false
    return isClient && !isOwn && !code.startsWith('"use client"') ? `"use client";\n${code}` : null
  },
}

// `@gild-ui/shared` names the engine's core (`@umber-style/core`), which this package does not depend
// on: the root of `umber-style` re-exports it. The core stays external, and once built the code and the
// declarations import it from `umber-style`, so neither names a package an app may not have.
const core = '"@umber-style/core"'
const coreThroughUmbrella = ({
  chunks,
}: {
  chunks: ReadonlyArray<{ outDir: string; fileName: string }>
}) => {
  for (const { outDir, fileName } of chunks) {
    const path = join(outDir, fileName)
    const code = readFileSync(path, 'utf8')
    if (code.includes(core)) writeFileSync(path, code.replaceAll(core, '"umber-style"'))
  }
}

const common: UserConfig = {
  entry,
  format: ['esm', 'cjs'],
  clean: true,
  // `@gild-ui/shared` and `@gild-ui/react-core` are dependencies: the code imports them by name. Their
  // types are compiled into the declarations: the props take this package's `#overrides`, and
  // `theme.components` the map `#theme-components` below.
  deps: {
    neverBundle: ['@umber-style/core'],
    dts: { alwaysBundle: [/^@gild-ui\/(?:shared|react-core)/], neverBundle: ['@umber-style/core'] },
  },
  // The `.types.ts` of `@gild-ui/react` this package takes its props from import `#overrides`, which is
  // this package's; the theme types of `@gild-ui/shared` type `theme.components` by the web's map.
  alias: {
    '#overrides': fileURLToPath(new URL('src/style/overrides.ts', import.meta.url)),
    '#theme-components': fileURLToPath(
      new URL('../react-core/src/theme/components.ts', import.meta.url)
    ),
  },
  plugins: [keepUseClient],
  hooks: { 'build:done': coreThroughUmbrella },
  // The plugin above keeps the directives, so the bundler's warning about them says nothing new.
  inputOptions: {
    onLog(level, log, defaultHandler) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') defaultHandler(level, log)
    },
  },
}

// Two builds of one source: the web's (`dist/web`, with the declarations, which both platforms use), and
// a phone's (`dist/native`), where a `.native` file wins over its web twin. The `react-native` condition
// of `publishConfig.exports` picks the second, as the engine's own entry does one level down.
export default defineConfig([
  { ...common, outDir: 'dist/web', dts: true },
  {
    ...common,
    outDir: 'dist/native',
    dts: false,
    inputOptions: {
      ...common.inputOptions,
      resolve: {
        extensions: ['.native.tsx', '.native.ts', '.tsx', '.ts', '.mjs', '.js', '.json'],
      },
    },
  },
])
