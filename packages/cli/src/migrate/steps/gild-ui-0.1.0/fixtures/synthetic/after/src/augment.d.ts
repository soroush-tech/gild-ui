import type { PaletteEntry } from '@gild-ui/core/theme'

declare module '@gild-ui/core/theme' {
  interface ThemePalette {
    brand: PaletteEntry
  }
  interface TabsVariants {
    pill: true
  }
}

declare module '@gild-ui/core/internal' {
  interface ThemeShape {
    components?: { Foo: string }
  }
}

declare module '@gild-ui/core/theme' {
  interface ThemeComponents {
    Foo: string
  }
  interface Other {}
}
