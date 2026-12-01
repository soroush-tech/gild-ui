'use client'

import { useContext, type ButtonHTMLAttributes } from 'react'
import { TableContext } from '../TableContext'
import { Icon, type IconName, type IconProps } from '../../Icon'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '../../style/styled'
import { mergeOverrides, type SlotProps, type StyleOverride } from '../../style/overrides'
import type { TableSortLabelSlot } from './TableSortLabel.types'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { space, get } from '@soroush.tech/styled-system'

export type TableSortLabelDirection = 'asc' | 'desc'

export interface TableSortLabelProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'style'>, SpaceProps {
  /** Marks the currently-sorted column - shows the icon fully opaque. Default: `false`. */
  isActive?: boolean
  /** Current sort direction - rotates the arrow. Default: `'asc'`. */
  direction?: TableSortLabelDirection
  /**
   * Hides the inactive sort icon, revealing it on hover/focus. Set `false` to
   * keep it always visible (dimmed while inactive). Inherited from the
   * enclosing `Table`'s `shouldHideSortIcon` via `TableContext`. Default: `true`.
   */
  shouldHideSortIcon?: boolean
  /** Sort arrow icon. Default: `'arrow_upward'`. */
  iconName?: IconName
  /** Extra props for the sort arrow icon. */
  iconProps?: Omit<IconProps, 'name'>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TableSortLabelSlot>
}

const shouldForwardProp = createShouldForwardProp([...props, 'isActive', 'shouldHideSortIcon'])

// A lean inline button that inherits the cell's typography and color - the
// active column keeps the header's color; the icon alone signals sort state.
const SortLabelRoot = styled('button', {
  name: 'TableSortLabel',
  label: 'TableSortLabel',
  shouldForwardProp,
  systemProps: [space],
})<{ isActive?: boolean; shouldHideSortIcon?: boolean } & SpaceProps>(
  {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: 0,
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    color: 'inherit',
    font: 'inherit',
  },
  ({ theme }) => ({
    '&:focus-visible': {
      outline: `2px solid ${get(theme, 'palette.primary.main')}`,
      outlineOffset: '2px',
    },
  }),
  // When the inactive icon is hidden, hover/focus reveals it (dimmed); the
  // active icon stays fully opaque and needs no reveal.
  ({ isActive, shouldHideSortIcon }) =>
    !isActive && shouldHideSortIcon
      ? { '&:hover .sort-icon, &:focus-visible .sort-icon': { opacity: 0.5 } }
      : {}
)

// `isDescending`, not `direction` - SVG elements have a native `direction`
// attribute that clashes with a custom string prop of the same name.
const shouldForwardIconProp = (prop: string) =>
  prop !== 'isDescending' && prop !== 'isActive' && prop !== 'shouldHideSortIcon'

const SortIcon = styled(Icon, {
  name: 'TableSortLabel',
  slot: 'icon',
  label: 'TableSortLabelIcon',
  shouldForwardProp: shouldForwardIconProp,
})<{
  isDescending: boolean
  isActive: boolean
  shouldHideSortIcon: boolean
}>(
  {
    transition: 'transform 0.2s ease, opacity 0.2s ease',
  },
  ({ isDescending }) => ({
    transform: isDescending ? 'rotate(180deg)' : 'none',
  }),
  // Active → fully opaque · inactive + hidden → invisible (hover reveals) ·
  // inactive + visible → dimmed.
  ({ isActive, shouldHideSortIcon }) => {
    const inactiveOpacity = shouldHideSortIcon ? 0 : 0.5
    return { opacity: isActive ? 1 : inactiveOpacity }
  }
)

export function TableSortLabel({
  isActive = false,
  direction = 'asc',
  shouldHideSortIcon,
  iconName = 'arrow_upward',
  iconProps,
  type = 'button',
  children,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<TableSortLabelProps>) {
  // Resolution: explicit prop → enclosing Table's context → default (hidden).
  const table = useContext(TableContext)
  const resolvedHideSortIcon = shouldHideSortIcon ?? table.shouldHideSortIcon ?? true

  return (
    <SortLabelRoot
      isActive={isActive}
      shouldHideSortIcon={resolvedHideSortIcon}
      type={type}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {children}
      <SortIcon
        name={iconName}
        size="1em"
        color="inherit"
        isDescending={direction === 'desc'}
        isActive={isActive}
        shouldHideSortIcon={resolvedHideSortIcon}
        {...iconProps}
        {...mergeOverrides({ style: iconProps?.style, className: 'sort-icon' }, slotProps?.icon)}
      />
    </SortLabelRoot>
  )
}
