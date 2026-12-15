import { themeDefault } from '@gild-ui/core/theme'
import type { AppBarPosition, AppBarSize } from '@gild-ui/shared/props/AppBar'
import { appBarBlur, appBarColor } from '@gild-ui/shared/styles/AppBar'
import { elevationStyle } from '../base/elevation'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'
import { onWeb, systemParsers } from '../style/systemProps'

/** What the styles of the root read. */
export interface AppBarStyleProps {
  size?: AppBarSize
  elevation?: number
  position?: AppBarPosition
}

type AppBarStyle = SharedStyleFunction<StyleTheme, AppBarStyleProps>

/** The bar: no shrinking, the full width. */
const appBarBase: SharedStyleObject = { flexShrink: 0, width: '100%' }

/** Above the page's content: an explicit `zIndex` prop, read later, wins. */
const appBarZOrder: AppBarStyle = ({ theme }) => ({ zIndex: theme.zOrder.appBar })

/** The shadow of its elevation: a `box-shadow` on the web, the platform's shadow on a phone. */
const appBarElevation: AppBarStyle = ({ theme, elevation = 4 }) => elevationStyle(theme, elevation)

/**
 * The padding of its size (`theme.defaults.size`, else `md`), and on the web the font size its text
 * inherits; a phone's text takes it from the bar's `TextScope`.
 */
const appBarSize: AppBarStyle = ({ theme, size }) => {
  const preset = theme.sizes[size ?? themeDefault(theme, 'size', 'md')]
  return {
    paddingTop: theme.space[preset.paddingTop],
    paddingBottom: theme.space[preset.paddingBottom],
    paddingLeft: theme.space[preset.paddingLeft],
    paddingRight: theme.space[preset.paddingRight],
    web: { fontSize: theme.fontSizes[preset.fontSize] },
  }
}

/**
 * What a phone draws of each position: it has no `fixed`, which is placed against its parent
 * (`absolute`), nor `sticky`, which stays where the flow puts it (`relative`).
 */
const PHONE_POSITIONS = {
  absolute: 'absolute',
  fixed: 'absolute',
  relative: 'relative',
  static: 'static',
  sticky: 'relative',
} as const satisfies Record<AppBarPosition, string>

/** Its position: the web's as it is, a phone's mapped. */
const appBarPosition: AppBarStyle = ({ position }) =>
  position === undefined
    ? null
    : { web: { position }, native: { position: PHONE_POSITIONS[position] } }

/** The styles of the root, in the order they are written. */
export const appBarStyles = [
  appBarBase,
  appBarZOrder,
  appBarElevation,
  appBarSize,
  appBarPosition,
] as const

/**
 * The style props of AppBar besides those of `Flex`: its `color`, the background of `theme.background`,
 * and the web's `blur`, a backdrop filter a phone does not have.
 */
export const appBarSystemProps = [...systemParsers([appBarColor]), ...onWeb([appBarBlur])]
