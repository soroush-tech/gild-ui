import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./Button` is `src/Button/index.ts`, built to `dist/Button.*`, and `.` is `index`.
const { exports } = JSON.parse(
  readFileSync(fileURLToPath(new URL('package.json', import.meta.url)), 'utf8')
) as { exports: Record<string, string> }

export default defineConfig({
  entry: Object.fromEntries(
    Object.entries(exports).map(([subpath, file]) => [
      subpath === '.' ? 'index' : subpath.slice(2),
      file,
    ])
  ),
  format: ['esm', 'cjs'],
  dts: true,
  // The tests import `@gild-ui/react` to compare it with this package; the build must not see them,
  // or its sources count as a library and get no declarations.
  tsconfig: 'tsconfig.build.json',
  clean: true,
  // The shared `*.types.ts` files of `@gild-ui/react` are compiled in; they name the slot overrides by
  // the subpath import `#overrides`, which is this package's own form of them.
  // The sources of `@gild-ui/react` that are compiled in start with `'use client'`, which a Vue build has
  // no use for: it does not warn about each of them.
  inputOptions: {
    onLog(level, log, handler) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') handler(level, log)
    },
  },
  alias: {
    '#overrides': fileURLToPath(new URL('src/overrides.ts', import.meta.url)),
  },
})
