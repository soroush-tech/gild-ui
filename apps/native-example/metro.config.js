// Metro for a pnpm workspace: Expo's default config finds the workspace root. The one addition is
// where `@gild-ui/react-native` comes from. Its `exports` point at the TypeScript source, which a
// published package swaps for `dist` (`publishConfig`); here the app reads the build, as an app that
// installs the package does: run `pnpm --filter @gild-ui/react-native build` first, and the same for
// `@gild-ui/react-native-markdown`.
const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const dist = (name) => path.join(__dirname, '..', '..', 'packages', name, 'dist')
const resolveRequest = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const entry = /^@gild-ui\/(react-native(?:-markdown)?)(?:\/(.+))?$/.exec(moduleName)
  if (entry) {
    return { type: 'sourceFile', filePath: path.join(dist(entry[1]), `${entry[2] ?? 'index'}.mjs`) }
  }
  return (resolveRequest ?? context.resolveRequest)(context, moduleName, platform)
}

module.exports = config
