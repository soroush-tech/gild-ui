// The run-time half of the compiler of `@gild-ui/vue/vite`: `compiled()`, the plugin of `configure`
// that takes the classes of the build's CSS files as written, and `leaveOut(styles, files)`, for a
// server that leaves the static styles of those files out of the HTML. An app takes them from here and
// never from the engine's packages.
import '../bridge'
export { compiled, leaveOut, type CompiledStyles } from '@umber-style/vite-vue/runtime'
