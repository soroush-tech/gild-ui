import { useContext } from 'react'
import { transition, transitions } from '@umber-style/motion'
import { at, state } from '@umber-style/react-native'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { TableSectionContext } from '@gild-ui/react-core/Table/TableSectionContext'
import {
  resolveTableSortIconHidden,
  tableSortIconOpacity,
  tableSortLabelIconShouldForwardProp,
  tableSortLabelShouldForwardProp,
  tableSortLabelSystemProps,
  type TableSortIconStyleProps,
} from '@gild-ui/shared/styles/TableSortLabel'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import type { TableSortLabelProps } from '@gild-ui/react-core/Table/TableSortLabel/TableSortLabel.types'
import { Icon } from '../Icon'
import { namesMotion } from '../transition/motion'
import { TableToneContext } from './TableLook'

// The phone's TableSortLabel, over the same props as the web's: a pressable, a button to the screen
// reader, with its label in a text of the cell's size (bold in a head, as the web's label inherits the
// `th`'s weight) and the arrow after it, turned over for a descending sort. A phone has no hover or
// focus: a hidden arrow is not revealed, so `shouldHideSortIcon={false}` keeps it in view, dimmed.

const LabelRoot = styled('button', {
  name: 'TableSortLabel',
  label: 'TableSortLabel',
  shouldForwardProp: tableSortLabelShouldForwardProp,
  systemProps: tableSortLabelSystemProps,
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  // The web's quarter of a `rem`.
  gap: theme.space[0.5],
  // The root names the states it reads, so the platform's Pressable reports them.
  ...at(state('pressed'), { opacity: 0.75 }),
}))

interface LabelTextProps {
  theme: StyleTheme
  sizeToken: keyof Theme['sizes']
  isHead: boolean
  tone?: string
}

const LabelText = styled('span', {
  label: 'TableSortLabelText',
  shouldForwardProp: (prop: string) => !['sizeToken', 'isHead', 'tone'].includes(prop),
})<Omit<LabelTextProps, 'theme'>>(({ theme, sizeToken, isHead, tone }: LabelTextProps) => ({
  fontSize: theme.fontSizes[theme.sizes[sizeToken].fontSize],
  ...(isHead && { fontWeight: 'bold' }),
  ...(tone !== undefined && { color: tone }),
}))

const SortIcon = styled(Icon, {
  name: 'TableSortLabel',
  slot: 'icon',
  label: 'TableSortLabelIcon',
  shouldForwardProp: tableSortLabelIconShouldForwardProp,
})<TableSortIconStyleProps>(namesMotion, (props: TableSortIconStyleProps) => ({
  opacity: tableSortIconOpacity(props),
  transform: props.isDescending ? 'rotate(180deg)' : 'rotate(0deg)',
  // It turns and fades as the web's does, over the same time: the motion driver eases both, at once
  // for a user who asked for less motion. The motion is named in an object style, so the arrow is an
  // animated view from the first render.
  ...transitions([
    transition({ property: 'transform', duration: 200, easing: 'ease' }),
    transition({ property: 'opacity', duration: 200, easing: 'ease' }),
  ]),
}))

/** The sort control of a column header: the label and an arrow that turns for a descending sort. */
export function TableSortLabel({
  isActive = false,
  direction = 'asc',
  shouldHideSortIcon,
  iconName = 'arrow_upward',
  iconProps,
  // A phone's pressable has no type.
  type: _type,
  children,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<TableSortLabelProps>) {
  const theme = useTheme()
  const table = useContext(TableContext)
  const section = useContext(TableSectionContext)
  const tone = useContext(TableToneContext)
  // Resolution: explicit prop → enclosing Table's context → default (hidden).
  const resolvedHideSortIcon = resolveTableSortIconHidden(
    shouldHideSortIcon,
    table.shouldHideSortIcon
  )
  const isLabelText = typeof children === 'string' || typeof children === 'number'
  const sizeToken = table.size ?? themeDefault(theme, 'size', 'md')
  // The web's arrow is `1em`, the size of the label's text.
  const fontSize = theme.fontSizes[theme.sizes[sizeToken].fontSize]
  // The icon's own `style` is merged with its slot's.
  const { style: iconStyle, ...icon } = iconProps ?? {}
  return (
    <LabelRoot role="button" {...mergeOverrides(slotProps?.root, { style, className })} {...rest}>
      {isLabelText ? (
        <LabelText sizeToken={sizeToken} isHead={section === 'head'} tone={tone}>
          {children}
        </LabelText>
      ) : (
        children
      )}
      <SortIcon
        name={iconName}
        size={fontSize}
        isDescending={direction === 'desc'}
        isActive={isActive}
        shouldHideSortIcon={resolvedHideSortIcon}
        {...icon}
        {...mergeOverrides({ style: iconStyle }, slotProps?.icon)}
      />
    </LabelRoot>
  )
}
