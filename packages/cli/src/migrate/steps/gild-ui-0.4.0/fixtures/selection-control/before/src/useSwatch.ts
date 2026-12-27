import { useTheme } from '@gild-ui/react'

// The color of a swatch, beside a switch statement of its own that is no theme's.
export function useSwatch(mode: 'on' | 'off'): string {
  const theme = useTheme()
  switch (mode) {
    case 'on':
      return theme.palette.primary.main
    default:
      return theme.switch.thumb
  }
}
