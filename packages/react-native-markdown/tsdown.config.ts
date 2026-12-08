import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./Preview` is `src/Preview/index.ts`, built to `dist/Preview.*`, and `.` is `index`.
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
  // The build reads the sources, not the tests.
  tsconfig: 'tsconfig.build.json',
  clean: true,
  // `@gild-ui/shared` is never installed by an app: its sources are compiled in.
  deps: { alwaysBundle: [/^@gild-ui\/shared/] },
})
