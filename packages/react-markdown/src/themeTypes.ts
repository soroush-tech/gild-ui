import type { ThemeSyntax } from '@gild-ui/shared/markdown/codeBlockData'

/**
 * Per-theme overrides for the `Mermaid` renderer, merged over (and winning against) its default
 * mermaid `themeVariables`. Common variables are listed for autocomplete; any other mermaid theme
 * variable is accepted. Set via `theme.mermaid` (e.g. `createTheme(darkTheme, { mermaid: ... })`).
 */
export interface MermaidThemeVariables {
  darkMode?: boolean
  background?: string
  fontFamily?: string
  fontSize?: string
  primaryColor?: string
  primaryTextColor?: string
  primaryBorderColor?: string
  secondaryColor?: string
  tertiaryColor?: string
  lineColor?: string
  textColor?: string
  mainBkg?: string
  noteBkgColor?: string
  noteTextColor?: string
  [variable: string]: string | number | boolean | undefined
}

/** The slots of `MarkdownLiveEdit` a theme can style, and `slotProps` can override. */
export type MarkdownLiveEditSlot = 'root' | 'block'
/** The slots of `MarkdownToolbar` a theme can style, and `slotProps` can override. */
export type MarkdownToolbarSlot = 'root' | 'strike' | 'tablePickerCell'
/** The slots of `CodeBlock` a theme can style, and `slotProps` can override. */
export type CodeBlockSlot = 'root' | 'surface'

// This package renders through Gild UI's `styled`, so its named roots (`MarkdownEditor`,
// `MarkdownPreview`, `MarkdownToolbar`, `CodeBlock`) resolve `theme.components` at run time. One
// block registers their slots on `@gild-ui/react`'s `ThemeComponents` and the two theme keys
// on the core's `ThemeShape` (its entry for our own packages, `@gild-ui/core/internal`); every entry
// of this package imports this file, so an app that imports any of them has
// `theme.components.MarkdownPreview` and `theme.syntax` typed. `ComponentConfig` comes
// in through an inline `import(...)` type, so nothing reads as unused under an app's
// `noUnusedLocals`, which ignores usage inside `declare module`.
declare module '@gild-ui/react' {
  interface ThemeComponents {
    MarkdownEditor?: import('@gild-ui/react').ComponentConfig
    MarkdownLiveEdit?: import('@gild-ui/react').ComponentConfig<
      Record<string, unknown>,
      MarkdownLiveEditSlot
    >
    MarkdownPreview?: import('@gild-ui/react').ComponentConfig
    MarkdownToolbar?: import('@gild-ui/react').ComponentConfig<
      Record<string, unknown>,
      MarkdownToolbarSlot
    >
    CodeBlock?: import('@gild-ui/react').ComponentConfig<Record<string, unknown>, CodeBlockSlot>
  }
}

declare module '@gild-ui/core/internal' {
  interface ThemeShape {
    /** Per-theme overrides for the `Mermaid` renderer's mermaid `themeVariables`. */
    mermaid?: MermaidThemeVariables
    /**
     * Syntax-highlighting tokens for `CodeBlock` - see `syntaxDark`/`syntaxLight`. Optional
     * only so `design-system`'s own `darkTheme` literal still satisfies `ThemeShape` in this
     * monorepo's source-consuming builds; `CodeBlock` requires it in practice (no fallback).
     */
    syntax?: ThemeSyntax
  }
}
