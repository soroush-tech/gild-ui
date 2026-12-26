// A theme on `baseTheme` that leaves out a color group, with no suppression: the program must fail,
// and `expect-errors.txt` holds what its output must say, naming the group.
import { baseTheme, createTheme, darkTheme } from '@gild-ui/core/theme'

export const missing = createTheme(baseTheme, {
  colorScheme: 'dark',
  palette: darkTheme.palette,
  background: darkTheme.background,
  border: darkTheme.border,
  skeleton: darkTheme.skeleton,
  selectionControl: darkTheme.selectionControl,
  shadow: darkTheme.shadow,
  shadows: darkTheme.shadows,
  logoFilter: darkTheme.logoFilter,
  portraitBlend: darkTheme.portraitBlend,
})
