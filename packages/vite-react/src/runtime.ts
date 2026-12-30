// The run-time half of the compiler of `@gild-ui/vite-react`: `compiled()`, the plugin of `configure`
// of `@gild-ui/react/engine` that takes the classes of the build's CSS files as written, and
// `leaveOut(styles, files)`, for a server that leaves the static styles of those files out of the HTML.
// They are the engine's, re-exported as they are, never wrapped: the build finds the setup module by
// its call of the engine's `compiled()`. An app takes them from here and never from the engine's packages.
export { compiled, leaveOut, type CompiledStyles } from '@umber-style/vite-react/runtime'
