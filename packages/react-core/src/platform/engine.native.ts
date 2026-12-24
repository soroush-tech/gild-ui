// What the sources of this package read from `@umber-style/react`, answered by the binding for
// phones: the build for phones (`dist/native`, `tsdown.config.ts`) and the tests of `--mode native`
// resolve that name to this module, and so do the build and the tests of `@gild-ui/react-native`. The three names
// of the web engine that a phone has no use for are here too, so the shared module that
// re-exports them builds; they throw if anything calls them.
export * from '@umber-style/react-native'

const webOnly = (name: string) => () => {
  throw new Error(`${name} is not available on React Native: the engine only has a web form.`)
}

export const getEngine = webOnly('getEngine')
export const useStyleValue = webOnly('useStyleValue')
export const ThemeScript = webOnly('ThemeScript')
