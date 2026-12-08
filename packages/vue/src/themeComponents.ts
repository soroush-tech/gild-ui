/**
 * Per-component theme customization, keyed by the name a styled element of this package gives the
 * theme: each key takes the component's `<Name>ThemeConfig` - its owner state, its slots, its default
 * props and variants - the same declaration `@gild-ui/react` has for it. The theme types of
 * `@gild-ui/shared` read it as `#theme-components` (see `tsconfig.json` and `tsdown.config.ts`). A
 * library adds its own components by declaration merging; an app checks its looks against it with
 * `satisfies ThemeComponents`.
 */
export interface ThemeComponents {}
