import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type UserConfig } from 'tsdown'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./style/styled` is `src/style/styled.ts`, built to `dist/<platform>/style/styled.*`. The types
// (`./*.types`) are no entry: the declarations of each package that uses them compile them in. The
// pattern `./native/*` is no entry either: it names the phone's build of the entries above by path.
const { publishConfig, exports } = JSON.parse(readFileSync(here('package.json'), 'utf8')) as {
  exports: Record<string, string>
  publishConfig: { exports: Record<string, unknown> }
}
const entry = Object.fromEntries(
  Object.keys(publishConfig.exports)
    .filter((subpath) => !subpath.includes('*'))
    .map((subpath) => [subpath.slice(2), exports[subpath]])
)

// A `'use client'` directive of a module that is not an entry is dropped by the bundler, and an app's
// bundler needs it on the first line of the file that holds the code: a chunk made of a module that has
// the directive gets it back, as in `@gild-ui/react`; an entry that is itself such a module keeps its own.
const clientModules = new Set<string>()
const posix = (id: string) => id.replaceAll('\\', '/')
const keepUseClient = {
  name: 'keep-use-client',
  transform: {
    filter: { code: /^\s*(?:\/\*[\s\S]*?\*\/\s*)?['"]use client['"]/ },
    handler(_code: string, id: string) {
      clientModules.add(posix(id))
      return null
    },
  },
  renderChunk(code: string, chunk: { moduleIds: string[]; facadeModuleId: string | null }) {
    const isClient = chunk.moduleIds.some((id) => clientModules.has(posix(id)))
    const isOwn = chunk.facadeModuleId !== null && clientModules.has(posix(chunk.facadeModuleId))
    return isClient && !isOwn && !code.startsWith('"use client"') ? `"use client";\n${code}` : null
  },
}

// `@gild-ui/shared` names the engine's core (`@umber-style/core`), which this package does not depend
// on: the binding of the web re-exports the same names. The core stays external, and once built the
// declarations import it from the binding, as those of `@gild-ui/react` do.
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

const common: UserConfig = {
  entry,
  format: ['esm', 'cjs'],
  clean: true,
  // `@gild-ui/shared` is a dependency: the code imports it by name. Its types are compiled into the
  // declarations, so `theme.components` is typed by this package's map (`#theme-components` below).
  deps: {
    neverBundle: ['@umber-style/core'],
    dts: { alwaysBundle: [/^@gild-ui\/shared/], neverBundle: ['@umber-style/core'] },
  },
  alias: { '#theme-components': here('src/theme/components.ts') },
  plugins: [keepUseClient],
  hooks: { 'build:done': coreThroughBinding },
  // The plugin above keeps the directives, so the bundler's warning about them says nothing new.
  inputOptions: {
    onLog(level, log, defaultHandler) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') defaultHandler(level, log)
    },
  },
}

// Two builds of one source: the web's (`dist/web`, with the declarations, which both platforms use),
// over the web's binding, and a phone's (`dist/native`), where the two engine packages are the modules
// of `src/platform`, over the binding for phones. The `react-native` condition of
// `publishConfig.exports` picks the second, as `@gild-ui/react-hybrid` does, and `./native/<entry>`
// names it with no condition: the builds of `@gild-ui/react-native` import it so, because a bundle of
// the web (Expo's, over react-native-web) sets no `react-native` condition and would take the first.
export default defineConfig([
  { ...common, outDir: 'dist/web', dts: true },
  {
    ...common,
    outDir: 'dist/native',
    dts: false,
    // The two engine packages are peers of the web's build; here they are the modules below, compiled in.
    deps: { ...common.deps, alwaysBundle: [/^@umber-style\/(?:react|styled)$/] },
    alias: {
      ...common.alias,
      '@umber-style/react': here('src/platform/engine.native.ts'),
      '@umber-style/styled': here('src/platform/styled.native.ts'),
    },
  },
])
