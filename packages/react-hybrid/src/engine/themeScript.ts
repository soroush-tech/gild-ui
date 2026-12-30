// The script of the stored theme: the engine's `ThemeScript`, which renders nothing on a phone, and its
// text, `themeScript`, for the `index.html` of a page rendered only in the browser. Not re-exported by
// `styleEngine`, which loads the engine's hooks: the entry that takes it from here loads nothing else, so
// a server component renders it.
export { ThemeScript } from '@umber-style/react-hybrid'
export type { ThemeScriptProps } from '@umber-style/react-hybrid'
export { themeScript } from '@umber-style/core'
export type { ThemeScriptOptions } from '@umber-style/core'
