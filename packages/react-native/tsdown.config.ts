import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

// One build entry per published export of package.json, so the list of entry points is kept once:
// `./Button` is `src/Button/index.ts`, built to `dist/Button.*`, and `.` is `index`.
const { exports } = JSON.parse(
  readFileSync(fileURLToPath(new URL('package.json', import.meta.url)), 'utf8')
) as { exports: Record<string, string> }

// The code of `@gild-ui/react-core` is a dependency, imported by name; its types are compiled into the
// declarations of this build, over the binding for phones: the two engine packages they import are
// answered by the modules of `react-core/src/platform`, and the two modules of those sources that have a
// form for each platform by this package's: `#overrides` by `src/platform/overrides.ts`, and `#bridge`,
// the registration of the themes with the engine, by `src/bridge.ts`, so the declarations augment no
// binding of the web, whose types they compile in.
const platform = (file: string) => fileURLToPath(new URL(`src/platform/${file}`, import.meta.url))
const core = (file: string) =>
  fileURLToPath(new URL(`../react-core/src/platform/${file}`, import.meta.url))

// The code imports `@gild-ui/react-core/<entry>`, whose build for phones the `react-native` condition picks,
// and a bundle of the web sets none: Expo's, over react-native-web, would take react-core's build of the
// web, which needs the web's binding. So the built code names `@gild-ui/react-core/native/<entry>`, the
// same build for phones by path, which every bundler resolves alike. The declarations name no
// react-core: its types are compiled in.
const reactCore = '"@gild-ui/react-core/'
const phoneBuildOfReactCore = ({
  chunks,
}: {
  chunks: ReadonlyArray<{ outDir: string; fileName: string }>
}) => {
  for (const { outDir, fileName } of chunks) {
    const path = join(outDir, fileName)
    const code = readFileSync(path, 'utf8')
    if (/\.[cm]js$/.test(fileName) && code.includes(reactCore))
      writeFileSync(path, code.replaceAll(reactCore, '"@gild-ui/react-core/native/'))
  }
}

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
  // `@gild-ui/shared` and `@gild-ui/react-core` are dependencies: the code imports them by name. Their
  // types are compiled into the declarations: the props take this package's `#overrides`, and
  // `theme.components` the map `#theme-components` below.
  deps: { dts: { alwaysBundle: [/^@gild-ui\/(?:shared|react-core)/] } },
  hooks: { 'build:done': phoneBuildOfReactCore },
  alias: {
    '@umber-style/react': core('engine.native.ts'),
    '@umber-style/styled': core('styled.native.ts'),
    '#overrides': platform('overrides.ts'),
    '#bridge': fileURLToPath(new URL('src/bridge.ts', import.meta.url)),
    // The theme types of `@gild-ui/shared` type `theme.components` by this map: the web's components,
    // whose types this package's are.
    '#theme-components': fileURLToPath(
      new URL('../react-core/src/theme/components.ts', import.meta.url)
    ),
  },
})
