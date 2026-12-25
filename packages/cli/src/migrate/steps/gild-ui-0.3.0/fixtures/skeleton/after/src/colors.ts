import type { darkTheme, lightTheme } from '@gild-ui/core/theme'

/** Every colour group of a theme of Gild UI but its skeleton, which the app's themes set themselves. */
export const groupsOf = ({
  colorScheme,
  palette,
  background,
  text,
  border,
  selectionControl,
  shadow,
  shadows,
  logoFilter,
  portraitBlend,
}: typeof lightTheme | typeof darkTheme) => ({
  colorScheme,
  palette,
  background,
  text,
  border,
  selectionControl,
  shadow,
  shadows,
  logoFilter,
  portraitBlend,
})
