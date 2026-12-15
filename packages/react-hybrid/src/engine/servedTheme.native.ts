import type { UseServedTheme, WarnIfUnconfigured } from './types'

/** A phone is not served: the provider renders its own theme from the first render. */
export const useServedTheme: UseServedTheme = () => undefined

/** A phone's binding reads the theme of the provider, or `serverTheme`, or its defaults: nothing to warn about. */
export const warnIfUnconfigured: WarnIfUnconfigured = () => {}
