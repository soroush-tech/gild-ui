import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./Button` is `src/Button/index.ts`, built to `dist/Button.*`, and `.` is `index`.
const { exports } = JSON.parse(
  readFileSync(fileURLToPath(new URL('package.json', import.meta.url)), 'utf8')
) as { exports: Record<string, string> }

// The shared sources of  () are compiled into this build, over the
// binding for phones: the two engine packages they import are answered by , and so is
// , the one module of the shared sources that has a form for each platform (see
// ).
const platform = (file: string) => fileURLToPath(new URL(`src/platform/${file}`, import.meta.url))

export default defineConfig({
  entry: Object.fromEntries(
    Object.entries(exports).map(([subpath, file]) => [
      subpath === '.' ? 'index' : subpath.slice(2),
      file,
    ])
  ),
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  // `@gild-ui/shared` is a dependency: the code imports it by name. Its types are compiled into the
  // declarations, so `theme.components` is typed by the map `#theme-components` below.
  deps: { dts: { alwaysBundle: [/^@gild-ui\/shared/] } },
  alias: {
    '@umber-style/react': platform('engine.ts'),
    '@umber-style/styled': platform('styled.ts'),
    '#overrides': platform('overrides.ts'),
    // The theme types of `@gild-ui/shared` type `theme.components` by this map: the web's components,
    // whose types this package's are.
    '#theme-components': fileURLToPath(
      new URL('../react/src/theme/components.ts', import.meta.url)
    ),
  },
})
