// Metro for a pnpm workspace: Expo's default config finds the workspace root. The one addition is
// where `@gild-ui/react-native` comes from. Its `exports` point at the TypeScript source, which a
// published package swaps for `dist` (`publishConfig`); here the app reads the build, as an app that
// installs the package does: run `pnpm --filter @gild-ui/react-native build` first, and the same for
// `@gild-ui/react-native-markdown`. The build of `@gild-ui/react-native` imports react-core's build for
// phones by path (`@gild-ui/react-core/native/<entry>`, a pattern of react-core's `publishConfig`
// only), which is `dist/native` of `@gild-ui/react-core`, built by the same `build:deps`.
const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const dist = (name) => path.join(__dirname, '..', '..', 'packages', name, 'dist')
const reactCoreNative = /^@gild-ui\/react-core\/native\/(.+)$/
// The libraries an app has one copy of. Gild's builds live outside the app, so an import of `react`
// or `react-native` from them would find the copy of the package it was built in (its devDependency),
// and the bundle would hold two Reacts or two React Natives. They are resolved from the app instead.
const singletons =
  /^(react|react-dom|react-native|react-native-web|react-native-svg|react-native-reanimated|react-native-worklets)(\/.*)?$/
const fromApp = path.join(__dirname, 'index.ts')
const resolveRequest = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = resolveRequest ?? context.resolveRequest
  if (singletons.test(moduleName) && !context.originModulePath.startsWith(__dirname)) {
    return resolve({ ...context, originModulePath: fromApp }, moduleName, platform)
  }
  const entry = /^@gild-ui\/(react-native(?:-markdown)?)(?:\/(.+))?$/.exec(moduleName)
  if (entry) {
    return { type: 'sourceFile', filePath: path.join(dist(entry[1]), `${entry[2] ?? 'index'}.mjs`) }
  }
  const native = reactCoreNative.exec(moduleName)
  if (native) {
    return {
      type: 'sourceFile',
      filePath: path.join(dist('react-core'), 'native', `${native[1]}.mjs`),
    }
  }
  return resolve(context, moduleName, platform)
}

module.exports = config
