import '../bridge'
import type { ThemeScriptOptions } from '@umber-style/vue'

// `themeScript` is the text of the script `ThemeScript` renders, for the `index.html` of a page rendered
// only in the browser.
export { ThemeScript, themeScript, type ThemeScriptOptions } from '@umber-style/vue'

/** The props of `ThemeScript`: the options of the script, and the nonce of the page's policy. */
export interface ThemeScriptProps extends ThemeScriptOptions {
  /** The nonce of the request, when the policy allows scripts by nonce. */
  readonly nonce?: string
}
