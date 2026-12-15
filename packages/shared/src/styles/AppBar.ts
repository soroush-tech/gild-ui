import { createShouldForwardProp, props } from './shouldForwardProp'
import {
  border,
  borderTop,
  borderRight,
  borderBottom,
  borderLeft,
  borderWidth,
  borderStyle,
  borderColor,
  flexbox,
  position,
  system,
  layout,
  space,
} from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { AppBarSize } from '../props/AppBar'
import type { StyleTheme } from '../theme/themes'

export const appBarShouldForwardProp = createShouldForwardProp([
  ...props,
  'elevation',
  'size',
  'blur',
])

/** What the styles of AppBar read. */
interface AppBarStyleProps {
  size?: AppBarSize
  blur?: boolean
  theme: StyleTheme
}

/** color → theme.background (background color of the bar) */
export const appBarColor = system({
  color: { property: 'backgroundColor', scale: 'background' },
})

// elevation → theme.shadows[value] via system(). One prop, one CSS property, one theme scale.
export const appBarElevation = system({
  elevation: { property: 'boxShadow', scale: 'shadows' },
})

/** A frosted glass behind the bar: the theme's blur. */
export const appBarBlur = ({ blur, theme }: AppBarStyleProps) =>
  blur
    ? { backdropFilter: `blur(${theme.blur})`, WebkitBackdropFilter: `blur(${theme.blur})` }
    : undefined

// Default stacking order so the bar layers above page content. Applied before the
// `position` group below, so an explicit `zIndex` prop still wins.
export const appBarZOrder = ({ theme }: AppBarStyleProps) => ({ zIndex: theme.zOrder.appBar })

/** The padding of a size of the theme, `theme.defaults.size` when none is given. */
export const appBarPadding = ({ theme, size }: AppBarStyleProps) => {
  const s = theme.sizes[size ?? themeDefault(theme, 'size', 'md')]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
  }
}

const sizeVariants = (styleProps: AppBarStyleProps) => {
  const { theme, size } = styleProps
  return {
    ...appBarPadding(styleProps),
    fontSize: theme.fontSizes[theme.sizes[size ?? themeDefault(theme, 'size', 'md')].fontSize],
  }
}

/** The bar: no shrinking, the full width. */
export const appBarBaseStyles = { flexShrink: 0, width: '100%' } as const

/** The styles of AppBar, in the order they are written. */
export const appBarStyles = [appBarBaseStyles, appBarElevation, sizeVariants] as const

// layout's built-in `size` shorthand maps to width+height - strip it so AppBar's own `size` prop
// (sm/md/lg) doesn't bleed into layout CSS.
export const appBarLayout = ({ size: _size, ...props }: Record<string, unknown>) => layout(props)

/** The style props of AppBar, in the order they are written: its color, the blur, the borders, ..., its stacking order and the position. */
export const appBarSystemProps = [
  appBarColor,
  appBarBlur,
  border,
  borderTop,
  borderRight,
  borderBottom,
  borderLeft,
  borderWidth,
  borderStyle,
  borderColor,
  flexbox,
  space,
  appBarLayout,
  appBarZOrder,
  position,
]
