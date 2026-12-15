import { createShouldForwardProp, props } from './shouldForwardProp'
import { system, layout, space } from '@soroush.tech/styled-system'
import { themeDefault, type ThemeIconSizes } from '@gild-ui/core/theme'
import type { IconSize } from '../props/Icon'
import type { TextColorToken } from '../props/Typography'
import type { Theme } from '../theme/themes'

export const iconShouldForwardProp = createShouldForwardProp([...props])

// color → theme.text; the styled svg's `fill: currentColor` then resolves to it,
// overriding the asset's baked fill attribute (CSS beats presentation attributes).
const colorSystem = system({
  color: { property: 'color', scale: 'text' },
})

/** The style props of Icon, in the order they are written. */
export const iconSystemProps = [layout, space, colorSystem]

/** The style of the root: the shapes take the color of the text. */
export const iconStyles = { fill: 'currentColor' } as const

/**
 * The width and height of an icon: a name of the theme's icon sizes is that size, anything else a length
 * as it stands, and no size the theme's `iconSize`, else `'lg'`.
 */
export const iconSize = (
  theme: Pick<Theme, 'icon' | 'defaults'>,
  size: IconSize | undefined
): string | number => {
  const named =
    typeof size === 'string' && Object.hasOwn(theme.icon, size)
      ? theme.icon[size as keyof ThemeIconSizes]
      : size
  return named ?? theme.icon[themeDefault(theme, 'iconSize', 'lg')]
}

/** The color of an icon: the one given, else the theme's `accentTextColor`, else `'primary'`. */
export const iconColor = (
  theme: Pick<Theme, 'defaults'>,
  color: TextColorToken | undefined
): TextColorToken => color ?? themeDefault(theme, 'accentTextColor', 'primary')
