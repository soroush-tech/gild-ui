import type { ButtonSize } from '@gild-ui/shared/props/Button'
import type { FabVariant } from '@gild-ui/shared/props/Fab'
import { elevationStyle } from '../base/elevation'
import {
  at,
  state,
  transition,
  transitions,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

/** What the styles of the root read: the values Fab and Button resolved. */
export interface FabStyleProps {
  size: ButtonSize
  fabVariant: FabVariant
  isCollapsed: boolean
  disabled: boolean
}

/** What the styles of the label read. */
export interface FabLabelStyleProps {
  isCollapsed: boolean
}

/** The moves of a fab's `properties`, in the time and the easing of `theme.transitions`. */
const motionOf = (theme: StyleTheme, properties: readonly string[]) =>
  transitions(
    properties.map((property) =>
      transition({
        property,
        duration: theme.transitions.duration.standard,
        easing: theme.transitions.easing.standard,
      })
    )
  )

/**
 * Over a contained Button: as tall as an avatar of its size (the same scale of round things), raised on
 * the shadow of elevation 6, which lifts under the pointer on the web and falls back as it is pressed;
 * a circle as wide as it is tall, or a pill whose label ends with more room than its icon starts with,
 * none collapsed. A radius no fab reaches rounds both. On the web its touch target is at least
 * `theme.space[6]` square, centred on it, however small the fab.
 */
const fabRoot: SharedStyleFunction<StyleTheme, FabStyleProps> = ({
  theme,
  size,
  fabVariant,
  isCollapsed,
  disabled,
}) => {
  // An avatar size is a length with a unit (`'40px'`): a phone takes its number.
  const side = theme.avatar[size]
  const points = Number.parseFloat(String(side))
  const isCircular = fabVariant === 'circular'
  const shadow = elevationStyle(theme, 6)
  return {
    borderRadius: 9999,
    ...motionOf(theme, [
      'background-color',
      'color',
      'border-color',
      'opacity',
      'box-shadow',
      'padding-left',
      'padding-right',
    ]),
    ...(isCircular
      ? { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }
      : {
          paddingLeft: isCollapsed ? 0 : theme.space[2],
          paddingRight: isCollapsed ? 0 : theme.space[3],
          maxWidth: '100%',
        }),
    web: {
      height: side,
      minWidth: side,
      ...(isCircular && { width: side }),
      ...shadow.web,
      ...(!disabled && {
        ...at(state('hovered'), { boxShadow: theme.shadows[8] }),
        ...at(state('pressed'), { boxShadow: theme.shadows[6] }),
      }),
      '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
      '&::after': {
        content: '""',
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100%',
        height: '100%',
        minWidth: theme.space[6],
        minHeight: theme.space[6],
      },
    },
    native: {
      height: points,
      minWidth: points,
      ...(isCircular && { width: points }),
      ...shadow.native,
    },
  }
}

/** The styles of the root, in the order they are written. */
export const fabRootStyles = [fabRoot] as const

/**
 * An extended fab's label, which collapses to nothing: on the web a column as wide as the label or none
 * (`1fr` and `0fr`), the width moving between the two; on a phone a box of no width that clips it. The
 * label stays in the tree, so the fab keeps its name.
 */
export const fabLabelStyles: SharedStyleFunction<StyleTheme, FabLabelStyleProps> = ({
  theme,
  isCollapsed,
}) => ({
  minWidth: 0,
  web: {
    display: 'grid',
    gridTemplateColumns: isCollapsed ? '0fr' : '1fr',
    ...motionOf(theme, ['grid-template-columns']),
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  native: { flexShrink: 1, ...(isCollapsed && { width: 0, overflow: 'hidden' }) },
})

/**
 * The label's text, on one line cut with an ellipsis. It starts a `theme.space[1.5]` in, the room
 * between the icon and the label, which goes with the label as it collapses.
 */
export const fabLabelTextStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  minWidth: 0,
  web: { display: 'block', textIndent: theme.space[1.5] },
  native: { marginStart: theme.space[1.5] },
})

/**
 * A circular fab's icon on a phone, in a view of its own that centres it: inside a text, iOS sets a view
 * on the text's baseline, below the middle of the fab. The web's icon sits in its label.
 */
export const fabIconContentStyles: SharedStyleObject = {
  native: { alignItems: 'center', justifyContent: 'center' },
}
