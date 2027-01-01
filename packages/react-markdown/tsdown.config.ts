import { platformBuild } from '@gild-ui/shared/build/tsdown'
import { defineConfig } from 'tsdown'

// The entries that are not client components: the root, a barrel whose client names reach a server
// component as references, and `CodeBlock`, which also exports the syntax presets an app's theme
// merges (`createTheme(darkTheme, { syntax: syntaxDark })`), often in a server module, where they
// must stay data. Their client component is a chunk of its own, with the directive.
const serverEntries = new Set(['index', 'CodeBlock'])

// A `'use client'` directive of a module that is not an entry is dropped by the bundler, and an app's
// bundler needs it on the first line of the file that holds the code: a chunk made of a module that
// has the directive gets it back, and so does the entry file of a folder that holds such a module (an
// entry that only re-exports a shared chunk), as in `@gild-ui/react`.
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
      (!serverEntries.has(chunk.name) &&
        index?.endsWith('/index.ts') === true &&
        hasClientModule(index.slice(0, index.lastIndexOf('/') + 1)))
    return isClient && !code.startsWith('"use client"') ? `"use client";\n${code}` : null
  },
}

export default defineConfig({
  ...platformBuild(new URL('package.json', import.meta.url)),
  // The declarations of the CommonJS build keep an import that loads a package for its declarations
  // alone (`import '@gild-ui/core/syntax'`, which adds `theme.syntax`), as the ESM build's do.
  dts: { sideEffects: true },
  plugins: [keepUseClient],
  // The plugin above keeps the directives, so the bundler's warning about them says nothing new.
  inputOptions: {
    onLog(level, log, defaultHandler) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') defaultHandler(level, log)
    },
  },
})
