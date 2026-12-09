import { negate } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { layout, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { StyleTheme } from '../theme/themes'

/** The list keeps the style props to itself. */
export const menuListShouldForwardProp = createShouldForwardProp([...props])

// `size` names the rows' density here, not layout's width-and-height shorthand.
const layoutWithoutSize = (styleProps: Record<string, unknown> & { theme?: StyleTheme }) =>
  layout({ ...styleProps, size: undefined })

/** The style props of the list: its space and layout, but `size`, after its own styles so they win. */
export const menuListSystemProps = [space, layoutWithoutSize]

/** The list: no bullets, a little room above and below its rows. */
export const menuListStyles = ({ theme }: { theme: StyleTheme }) => ({
  listStyle: 'none',
  margin: 0,
  paddingLeft: 0,
  paddingRight: 0,
  paddingTop: theme.space[0.5],
  paddingBottom: theme.space[0.5],
  outline: 'none',
  // A list with no row to focus takes focus itself - outlined for the keys, the way a row is.
  '&:focus-visible': {
    outline: `${theme.borderWidths.base} solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
    outlineOffset: negate(theme.borderWidths.base),
  },
})
