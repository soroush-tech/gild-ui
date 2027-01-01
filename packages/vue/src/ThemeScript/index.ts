import '../bridge'
import type { ThemeScriptOptions } from '@umber-style/vue'

// `themeScript` is the text of the script `ThemeScript` renders, for the `index.html` of a page rendered
// only in the browser. `themeAttributes` gives the attributes of `<html>` for a server that renders with
// the theme cookies of the request: the chosen name (else the default) and the choices the browser
// hydrates with.
export {
  themeAttributes,
  ThemeScript,
  themeScript,
  type ThemeChoices,
  type ThemeScriptOptions,
} from '@umber-style/vue'

/** The props of `ThemeScript`: the options of the script, and the nonce of the page's policy. */
export interface ThemeScriptProps extends ThemeScriptOptions {
  /** The nonce of the request, when the policy allows scripts by nonce. */
  readonly nonce?: string
}
