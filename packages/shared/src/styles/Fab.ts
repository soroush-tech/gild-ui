import { transition, transitions } from '@umber-style/motion'
import { get, space } from '@soroush.tech/styled-system'
import type { FabVariant } from '../props/Fab'
import type { ButtonSize } from '../props/Button'
import type { StyleTheme } from '../theme/themes'

/** A Button is the root's target: everything but the fab's own look goes on to it. */
export const fabShouldForwardProp = (prop: string) =>
  prop !== 'fabVariant' && prop !== 'isCollapsed'

/** The label keeps `isCollapsed` to itself. */
export const fabLabelShouldForwardProp = (prop: string) => prop !== 'isCollapsed'

/**
 * The style props of the root: after its own styles, so a margin or padding of the instance - a
 * `theme.space` key - wins over the fab's.
 */
export const fabSystemProps = [space]

/** What the root's styles read. */
export interface FabRootStyleProps {
  theme: StyleTheme
  size?: ButtonSize
  fabVariant: FabVariant
  isCollapsed: boolean
}

/** The root: a raised circle, or a pill with its label. */
export const fabRootStyles = ({ theme, size, fabVariant, isCollapsed }: FabRootStyleProps) => {
  // A fab is as tall as an avatar of its size: the same scale of round things.
  const side = get(theme, `avatar.${size}`)
  const { duration, easing } = theme.transitions
  const move = (property: string) =>
    transition({ property, duration: duration.standard, easing: easing.standard })
  return {
    height: side,
    // Rises under the pointer, and falls back as it is pressed: a press does not lift it further.
    boxShadow: theme.shadows[6],
    '&:hover:not(:disabled)': { boxShadow: theme.shadows[8] },
    '&:active:not(:disabled)': { boxShadow: theme.shadows[6] },
    ...transitions(
      [
        'background-color',
        'color',
        'border-color',
        'opacity',
        'box-shadow',
        'padding-left',
        'padding-right',
      ].map(move)
    ),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    // A target of the least size a finger needs, centred on the fab - the fab is not drawn larger.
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
    // The icon and the label shrink with the fab, so a long label is cut, not the fab's end.
    '& > span': { minWidth: 0 },
    ...(fabVariant === 'circular'
      ? { width: side, minWidth: side, padding: 0, borderRadius: '50%' }
      : {
          // More room after the label than before the icon, as the text ends the fab. Collapsed, there
          // is none, and the fab is as wide as it is tall: a circle with its icon centred, whatever the
          // icon's size.
          minWidth: side,
          paddingLeft: isCollapsed ? 0 : theme.space[2],
          paddingRight: isCollapsed ? 0 : theme.space[3],
          borderRadius: '9999px',
          maxWidth: '100%',
        }),
  }
}

// A column that is as wide as the label - or nothing, collapsed: the width moves between the two
// (`1fr` and `0fr`), so the label is cut by its container as well as it moves.
export const fabLabelStyles = ({
  theme,
  isCollapsed,
}: {
  theme: StyleTheme
  isCollapsed: boolean
}) => ({
  display: 'grid',
  gridTemplateColumns: isCollapsed ? '0fr' : '1fr',
  minWidth: 0,
  ...transition({
    property: 'grid-template-columns',
    duration: theme.transitions.duration.standard,
    easing: theme.transitions.easing.standard,
  }),
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})

// One line, cut with an ellipsis where its container ends. Its first line starts a `theme.space[1.5]`
// in, which is the room between the icon and the label - and goes with the label as it collapses.
export const fabLabelTextStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'block',
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  textIndent: theme.space[1.5],
  whiteSpace: 'nowrap',
})
