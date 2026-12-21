// `when(name)` and `whenScheme(scheme)` are style keys: a style for the theme (or the colour scheme) the
// nearest switch shows. `px()`, `rem()` and `ms()` write a value with its unit, as a theme writes its
// lengths: `'4px'`, `'1rem'` and `'200ms'` on the web, numbers on a phone. `themeClass(theme)` is the class
// that declares a theme, for the element of an app that holds it (`<html>`, under `ThemeProvider isRoot`).
export { alpha, css, ms, negate, px, rem, themeClass, when, whenScheme } from '../styleEngine'
