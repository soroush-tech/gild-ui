import type { ThemeSize } from '@gild-ui/core/theme'
import {
  at,
  multiply,
  state,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

type ThemeStyle<Props = object> = SharedStyleFunction<StyleTheme, Props>

/** What the root's styles read: whether the field is off. */
export interface TransferListRootStyleProps {
  isDisabled: boolean
}

/** The row of the two lists and the buttons between them; along a column (a FormControl's) it takes the whole width. */
export const transferListRootStyles: ThemeStyle<TransferListRootStyleProps> = ({
  theme,
  isDisabled,
}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'stretch',
  alignSelf: 'stretch',
  gap: theme.space[2],
  ...(isDisabled && { opacity: 0.5 }),
})

/** What a list's styles read: whether the field is in error. */
export interface TransferListListStyleProps {
  isError: boolean
}

/**
 * A list: a flat `Paper` with a border, in the error colour when the field is in error, sharing the row
 * with the other list. Its padding is none (`p={0}`, given to the `Paper`): its rows are padded.
 */
export const transferListListStyles: ThemeStyle<TransferListListStyleProps> = ({
  theme,
  isError,
}) => ({
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
  overflow: 'hidden',
  borderWidth: theme.borderWidths.thin,
  borderStyle: 'solid',
  borderColor: isError ? theme.palette.error.main : theme.border.default,
})

/** A list's header: its select-all checkbox, its title and its count, over a line. */
export const transferListHeaderStyles: ThemeStyle = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[1],
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  borderBottomWidth: theme.borderWidths.thin,
  borderBottomColor: theme.border.default,
  web: { borderBottomStyle: 'solid' },
})

/** The title: the room the checkbox and the count leave. */
export const transferListTitleStyles: SharedStyleObject = {
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
}

/** The count, on one line, in the secondary text colour (a phone's text is told it by a scope). */
export const transferListCountStyles: ThemeStyle = ({ theme }) => ({
  flexShrink: 0,
  web: { color: theme.text.secondary, whiteSpace: 'nowrap' },
})

/** The rows of a list, which scroll down: 14rem tall on the web, 224 points on a phone. */
export const transferListItemsStyles: SharedStyleObject = {
  web: { height: '14rem' },
  native: { height: 224 },
}

/** A row, shaded under the pointer on the web (a phone has no hover). */
export const transferListItemStyles: ThemeStyle = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  web: at(state('hovered'), { backgroundColor: theme.background.secondary }),
})

/** A row's checkbox, which is the row: it fills it and holds its padding, so a press anywhere on it toggles. */
export const transferListCheckStyles: ThemeStyle = ({ theme }) => ({
  flexGrow: 1,
  flexShrink: 1,
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  boxSizing: 'border-box',
})

/** The column of the buttons between the lists. */
export const transferListControlsStyles: ThemeStyle = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'stretch',
  gap: theme.space[1],
})

/** A move's chevrons, in a row (they turn around right to left: `dir()`, in the component). */
export const transferListIconStyles: SharedStyleObject = {
  flexDirection: 'row',
  alignItems: 'center',
  web: { display: 'inline-flex' },
}

/** What a chevron's styles read: the size of its button, and whether it is the second of two. */
export interface TransferListChevronStyleProps {
  size: ThemeSize
  isSecond: boolean
}

/** A chevron: the second of two overlaps the first by half its size (the text size of its button). */
export const transferListChevronStyles: ThemeStyle<TransferListChevronStyleProps> = ({
  theme,
  size,
  isSecond,
}) => ({
  flexDirection: 'row',
  web: { display: 'inline-flex' },
  ...(isSecond && {
    marginInlineStart: multiply(theme.fontSizes[theme.sizes[size].fontSize], -0.5),
  }),
})
