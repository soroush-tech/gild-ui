import type { ThemeSwitch } from '@gild-ui/core/theme'

declare module '@gild-ui/core/theme' {
  interface ThemeSwitch {
    glow: string
  }
}

export type Thumb = ThemeSwitch['thumb']
