import { iconData } from '@gild-ui/shared/icons/icons'
import type { IconName } from '@gild-ui/shared/props/Icon'
import { icons } from '../Icon/icons'

/**
 * The drawing of an icon in a color of its own, for a part whose icon takes the color of its text on
 * the web (`color="inherit"`), which a phone has no form of: the text's color is given instead, as a
 * value (a palette's `main` or `contrastText`). `Icon` takes a color of `theme.text` only.
 */
export function Glyph({
  name,
  size,
  color,
}: Readonly<{ name: IconName; size: number; color: string }>) {
  const Drawing = icons[name]
  return (
    <Drawing
      width={size}
      height={size}
      color={color}
      fill={iconData[name].svg.fill === 'none' ? 'none' : color}
    />
  )
}
