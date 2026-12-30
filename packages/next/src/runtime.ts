// The run-time half of the compiler of `@gild-ui/next/config`: `compiled()`, the plugin of `configure`
// of `@gild-ui/react/engine` that takes the classes of the build's CSS files as written. It is the
// engine's, re-exported as it is, never wrapped: the build finds the setup module by its call of the
// engine's `compiled()`. An app takes it from here and never from the engine's packages.
export { compiled } from '@umber-style/turbopack-next/runtime'
