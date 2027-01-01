// `theme.syntax` is the core's (`@gild-ui/core/syntax`), declared once for the three markdown packages.
// This import loads it: every entry imports this file, so the declarations of each reach that entry.
import '@gild-ui/core/syntax'
import type { ComponentConfig } from '@gild-ui/react-native'

/** The slots of `CodeBlock` a theme can style, and `slotProps` can override. */
export type CodeBlockSlot = 'root' | 'surface'

// This package draws through the styling of Gild UI for React Native, so its named roots
// (`MarkdownPreview`, `CodeBlock`) resolve `theme.components` at run time, as in
// `@gild-ui/react-markdown`. One block registers their slots on `ThemeComponents`; every entry of this
// package imports this file, so an app that imports any of them has them, and `theme.syntax`, typed.
declare module '@gild-ui/react-native' {
  interface ThemeComponents {
    MarkdownPreview?: ComponentConfig
    CodeBlock?: ComponentConfig<Record<string, unknown>, CodeBlockSlot>
  }
}
