// What our own packages share and an app never names: the entry is no part of the public API, and
// no docs page, README or catalog lists it. `ThemeShape` is here for the platform packages, which
// build their shape on it, and for a library that adds a theme key of its own by declaration
// merging against this module (`declare module '@gild-ui/core/internal' { interface ThemeShape {
// ... } }`); the signatures of `@gild-ui/core/theme` read it from the same declaration.
// `ThemeStructure` (the shape of `baseTheme`) and `ThemeColors` (what `createTheme` asks for on
// it) are that shape without and with only its colors, which `createTheme`'s signature names.
export type { ThemeColors, ThemeShape, ThemeStructure } from '../theme/shape'
// `warnAboutMissingColors` is the development check every `ThemeProvider` runs on its theme.
export { findMissingColors, warnAboutMissingColors } from '../theme/missingColors'
