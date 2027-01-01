// No hook and no context: a server component (the root layout) renders it in the head of the page.
// `themeScript` is the text of the same script, for the `index.html` of a page rendered only in the browser.
// `themeAttributes` gives the attributes of `<html>` for a server that renders with the theme cookies of
// the request: the chosen name (else the default) and the choices the browser hydrates with.
export {
  themeAttributes,
  ThemeScript,
  themeScript,
  type ThemeChoices,
  type ThemeScriptOptions,
  type ThemeScriptProps,
} from '@gild-ui/react-core/styleEngine'
