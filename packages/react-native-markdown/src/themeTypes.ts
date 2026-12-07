import type { ComponentConfig } from '@gild-ui/react-native'
import type { ThemeSyntax } from '../../react-markdown/src/CodeBlock/CodeBlock.data'

/** The slots of `CodeBlock` a theme can style, and `slotProps` can override. */
export type CodeBlockSlot = 'root' | 'surface'

// This package draws through the styling of Gild UI for React Native, so its named roots
// (`MarkdownPreview`, `CodeBlock`) resolve `theme.components` at run time, as in
// `@gild-ui/react-markdown`. One block registers their slots on `ThemeComponents` and `theme.syntax` on
// the core's `ThemeShape` (its entry for our own packages, `@gild-ui/core/internal`); every entry of this
// package imports this file, so an app that imports any of them has them typed.
declare module '@gild-ui/react-native' {
  interface ThemeComponents {
    MarkdownPreview?: ComponentConfig
    CodeBlock?: ComponentConfig<Record<string, unknown>, CodeBlockSlot>
  }
}

declare module '@gild-ui/core/internal' {
  interface ThemeShape {
    /**
     * Syntax-highlighting tokens for `CodeBlock` - see `syntaxDark`/`syntaxLight`. Optional only so the
     * base theme still satisfies `ThemeShape`; `CodeBlock` requires it in practice (no fallback). On a phone
     * its `font` is not used: code is set in the platform's monospace font.
     */
    syntax?: ThemeSyntax
  }
}
