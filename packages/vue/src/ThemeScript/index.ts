import type { ThemeScriptOptions } from '@umber-style/core'

export { ThemeScript } from '@umber-style/vue'

/** The props of `ThemeScript`: the options of the script, and the nonce of the page's policy. */
export interface ThemeScriptProps extends ThemeScriptOptions {
  /** The nonce of the request, when the policy allows scripts by nonce. */
  readonly nonce?: string
}
