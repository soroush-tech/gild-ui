// The script of the stored theme: the engine's `ThemeScript`, which renders nothing on a phone, and its
// text, `themeScript`, for the `index.html` of a page rendered only in the browser; and `themeAttributes`,
// the attributes of `<html>` for a server that renders with the theme cookies of the request. Not
// re-exported by `styleEngine`, which loads the engine's hooks: the entry that takes it from here loads
// nothing else, so a server component renders it.
export { ThemeScript } from '@umber-style/react-hybrid'
export type { ThemeScriptProps } from '@umber-style/react-hybrid'
export { themeAttributes, themeScript } from '@umber-style/core'
export type { ThemeChoices, ThemeScriptOptions } from '@umber-style/core'
