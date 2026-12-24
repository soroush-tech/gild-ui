// One program, one entry: an app that imports only `@gild-ui/vue/Alert` has the themes registered with
// the binding, as the declarations of the entry load the bridge. Without it, the binding's `Theme` is
// its own empty fallback, and `palette` is not one of its keys.
import type { AlertProps } from '@gild-ui/vue/Alert'
import type { Theme } from '@umber-style/vue'

export type Severity = AlertProps['severity']
export type Primary = Theme['palette']['primary']['main']
