// What a library adds to the theme by augmentation, as the markdown package does: the key
// `themePieces.ts` reads with `Theme['mermaid']`, which the step leaves and reports (THM-012).
declare module '@gild-ui/core/internal' {
  interface ThemeShape {
    mermaid?: { theme: string }
  }
}

export {}
