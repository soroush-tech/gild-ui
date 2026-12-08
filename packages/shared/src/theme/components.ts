/**
 * `theme.components` as a program types it when it compiles these sources with no map of its own (the
 * `imports` of this package's `package.json`): no component of its own. Each platform package maps
 * `#theme-components` to the map of its own components instead, and its built declarations carry that
 * one; a program that compiles a platform's sources outside it (a workspace package or app that reads
 * them from source) types their `theme.components` by this one.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- open on purpose: no component is known here
export interface ThemeComponents {}
