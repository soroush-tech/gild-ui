'use client'

import { useContext, useEffect, type MouseEvent, type ReactNode } from 'react'
import { alpha, styled, type AlphaColor } from '../../style/styled'
import { type StyleTheme, type Theme } from '../../theme/themes'
import { get } from '@soroush.tech/styled-system'
import { Flex } from '../../Flex'
import { Icon, type IconName } from '../../Icon'
import { Portal } from '../../Portal'
import { Pressable, type PressableProps } from '../../Pressable'
import { Typography } from '../../Typography'
import { mergeOverrides, type SlotProps, type StyleOverride } from '#overrides'
import type { SidebarItemSlot } from './SidebarItem.types'
import {
  SidebarContext,
  type SidebarAnchor,
  type SidebarItemVariant,
  type SidebarLayout,
} from '../SidebarContext'

/** Density token - controls padding and font size. Resolves against `theme.sizes`. */
export type SidebarItemSize = keyof Theme['sizes']

export interface SidebarItemProps extends Omit<
  PressableProps,
  'children' | 'feedback' | 'activeOpacity' | 'size' | 'style' | 'slotProps'
> {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SidebarItemSlot>
  /** Icon shown in both the collapsed and open states - pinned to the anchored edge. */
  icon: IconName
  /** Accessible name; also the default visible content while open. */
  label: string
  /** Visual style - overrides the enclosing `Sidebar`'s `variant` (default `'text'`). */
  variant?: SidebarItemVariant
  /** Padding and font size - resolves against `theme.sizes`. Default: `'sm'`. */
  size?: SidebarItemSize
  /**
   * Active state - drives `aria-pressed` and the selected fill. A link (an item given `href`)
   * is marked the current page with `aria-current` by the caller instead: pass
   * `aria-current="page"` and `aria-pressed={undefined}`, which win over the item's own.
   */
  isSelected?: boolean
  /**
   * Custom open-state content rendered instead of the label text (badges,
   * counts, ...) - or, under the enclosing `Sidebar`'s `hasPanel`, the content of
   * the panel column, shown while this item is selected.
   */
  children?: ReactNode
  /** Fired when the item is activated. */
  onSelect?: () => void
}

interface SidebarItemRootProps {
  anchor: SidebarAnchor
  layout: SidebarLayout
  isSelected?: boolean
  // Named apart from Pressable's own props so both reach the styled root:
  // Pressable draws the press feedback, this picks the resting look.
  itemVariant: SidebarItemVariant
  size: SidebarItemSize
  color: NonNullable<PressableProps['color']>
  disabled?: boolean
}

// The same density scale the rest of the library uses, so a rail lines up with
// the app's other controls - but without a button's uppercase / bold / tracking,
// which a navigation label has no business carrying.
const densityStyles = ({ theme, size, layout }: SidebarItemRootProps & { theme: StyleTheme }) => {
  const s = theme.sizes[size]
  // Stacked, the label is a caption under its icon and the item only needs room to breathe.
  if (layout === 'stacked') {
    return {
      paddingTop: theme.space[0.5],
      paddingBottom: theme.space[0.5],
      paddingLeft: 0,
      paddingRight: 0,
      fontSize: theme.fontSizes[0],
      lineHeight: 1.2,
      whiteSpace: 'nowrap' as const,
    }
  }
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    // Row height follows the padding alone, not the inherited leading.
    lineHeight: 1,
    // The rail animates its width, so for the whole transition the content is
    // laid out against a width narrower than it needs. Left to wrap, every label
    // would break onto a second line, double each row's height, and shift the
    // rows below - then snap back once the rail finished. Nothing wraps, so the
    // row height is fixed and Sidebar's overflowX clips the not-yet-visible text
    // instead. Set here rather than on the label so custom `children` are covered too.
    whiteSpace: 'nowrap' as const,
  }
}

// Where the content sits along the row: pinned to the anchored edge, so the icon holds its
// position while the rail opens and closes - or in the middle, stacked.
const justifyFor = ({ anchor, layout }: SidebarItemRootProps): string => {
  if (layout === 'stacked') return 'center'
  return anchor === 'right' ? 'flex-end' : 'flex-start'
}

const layoutStyles = (props: SidebarItemRootProps) => ({
  width: '100%',
  alignItems: 'center',
  justifyContent: justifyFor(props),
})

// A stacked item: the fill is the icon's pill, not the row, which carries the label's color.
const stackedStateStyles = ({
  theme,
  color,
  isSelected,
  itemVariant,
  disabled,
}: SidebarItemRootProps & { theme: StyleTheme }) => {
  const { main } = theme.palette[color]
  return {
    border: `${theme.borderWidths.thin} solid transparent`,
    borderRadius: theme.radii.sq,
    color: isSelected ? main : get(theme, 'text.primary'),
    fontWeight: isSelected ? 600 : 400,
    '&:disabled, &[aria-disabled="true"]': { opacity: 0.5 },
    // The tint of a hovered row is on its pill.
    ...(disabled || itemVariant === 'plain'
      ? {}
      : {
          '&:hover [data-sidebar-pill]': {
            backgroundColor: alpha(main, isSelected ? 0.32 : 0.08),
          },
        }),
  }
}

// The resting look. Press feedback is Pressable's job - these add only the hover
// fade and the selected state on top of it. A transparent border on the
// non-outlined variants keeps every item the same size.
const stateStyles = (props: SidebarItemRootProps & { theme: StyleTheme }) => {
  const { theme, color, isSelected, itemVariant, layout, disabled } = props
  const { main } = theme.palette[color]
  if (layout === 'stacked') return stackedStateStyles(props)
  const outlined = itemVariant === 'outlined'
  const base = {
    border: `${theme.borderWidths.thin} solid ${
      outlined ? get(theme, 'border.light') : 'transparent'
    }`,
    borderRadius: theme.radii.sq,
    color: get(theme, 'text.primary'),
    // Two selectors: `:disabled` never matches the element Pressable renders by
    // default, which carries `aria-disabled` instead.
    '&:disabled, &[aria-disabled="true"]': { opacity: 0.5 },
  }
  // Suppressed rather than guarded by `:not(:disabled)`, which a non-form element
  // defeats - the same reason Pressable gates its press feedback on the prop.
  const hoverFill = (backgroundColor: string | AlphaColor) =>
    disabled ? {} : { '&:hover': { backgroundColor } }

  // plain carries selection in the text color alone - no fill, no feedback.
  if (itemVariant === 'plain') {
    return { ...base, color: isSelected ? main : get(theme, 'text.primary') }
  }

  if (isSelected) {
    return {
      ...base,
      backgroundColor: alpha(main, 0.16),
      color: main,
      ...(outlined && { borderColor: main }),
      ...hoverFill(alpha(main, 0.24)),
      // Pressable's press tint is calibrated for an unfilled surface; a selected
      // item is already filled, so it needs a stronger one.
      ...(disabled ? {} : { '&:active': { backgroundColor: alpha(main, 0.24) } }),
    }
  }

  // Unselected items let Pressable's own press tint through untouched.
  return { ...base, ...hoverFill(alpha(main, 0.08)) }
}

const SidebarItemRoot = styled(Pressable, {
  name: 'SidebarItem',
  label: 'SidebarItem',
  shouldForwardProp: (prop) =>
    prop !== 'anchor' &&
    prop !== 'layout' &&
    prop !== 'isSelected' &&
    prop !== 'itemVariant' &&
    prop !== 'size',
})<SidebarItemRootProps>(densityStyles, layoutStyles, stateStyles)

interface SidebarItemPillProps {
  isSelected?: boolean
  itemVariant: SidebarItemVariant
  color: NonNullable<PressableProps['color']>
}

// A stacked item's icon sits on a pill: the selected fill is there, and so is the hover tint.
const SidebarItemPill = styled('span', {
  name: 'SidebarItem',
  slot: 'pill',
  label: 'SidebarItemPill',
  shouldForwardProp: (prop) => prop !== 'isSelected' && prop !== 'itemVariant' && prop !== 'color',
})<SidebarItemPillProps>(({ theme, color, isSelected, itemVariant }) => {
  const { main } = theme.palette[color]
  // plain carries selection in the text color alone - no pill fill.
  const isPlain = itemVariant === 'plain'
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '3.5rem',
    height: '2rem',
    borderRadius: '1rem',
    transition: 'background-color 150ms',
    backgroundColor: isSelected && !isPlain ? alpha(main, 0.24) : 'transparent',
  }
})

/**
 * One entry of a `Sidebar`: an icon pinned to the anchored edge, plus content
 * shown while the rail is open - the `label` by default, or custom `children`
 * (on a right-anchored rail the content renders to the icon's left). Built on
 * `Pressable`, so it is a real button carrying nothing but the styling declared
 * here - no inherited uppercase, weight, or tracking.
 */
export function SidebarItem({
  icon,
  label,
  variant,
  size = 'sm',
  color = 'primary',
  children,
  onSelect,
  onClick,
  isSelected,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<SidebarItemProps>) {
  const {
    isOpen,
    anchor,
    variant: railVariant,
    layout,
    hasPanel,
    panelId,
    panelNode,
    setPanelLabel,
  } = useContext(SidebarContext)
  const resolvedVariant = variant ?? railVariant
  const isStacked = layout === 'stacked'
  // With a panel, children belong to it, so the row falls back to the label.
  const ownsPanel = hasPanel && children != null
  const isPorting = ownsPanel && (isSelected ?? false)

  // Only the name is published upward - the content is ported, not lifted. The
  // cleanup runs before the newly selected item's effect, so handing the panel
  // from one item to the next leaves the winner's label in place.
  useEffect(() => {
    if (!isPorting || !setPanelLabel) {
      return
    }
    setPanelLabel(label)
    return () => setPanelLabel(null)
  }, [isPorting, label, setPanelLabel])

  // HTMLElement, not HTMLButtonElement: Pressable renders a div by default, and
  // `as` can make it any tag - matching the handler type Pressable itself uses.
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event)
    onSelect?.()
  }

  return (
    <>
      <SidebarItemRoot
        // plain refuses press feedback too, matching its lack of a hover fill; a stacked item's
        // feedback is on its pill.
        feedback={resolvedVariant === 'plain' || isStacked ? 'none' : 'highlight'}
        color={color}
        size={size}
        itemVariant={resolvedVariant}
        isSelected={isSelected}
        anchor={anchor}
        layout={layout}
        aria-label={label}
        aria-pressed={isSelected ?? false}
        // An item driving a panel is a disclosure too. aria-controls points at the
        // panel only while this item is porting into it - the element stays
        // mounted either way, but collapses when empty.
        {...(ownsPanel && {
          'aria-expanded': isSelected ?? false,
          'aria-controls': isPorting ? panelId : undefined,
        })}
        onClick={handleClick}
        {...rest}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        {isStacked ? (
          <Flex as="span" flexDirection="column" alignItems="center" gap={0.5} flexShrink={0}>
            <SidebarItemPill
              data-sidebar-pill
              color={color}
              isSelected={isSelected}
              itemVariant={resolvedVariant}
              {...slotProps?.pill}
            >
              <Icon name={icon} size="1.5rem" color="inherit" />
            </SidebarItemPill>
            {(ownsPanel ? null : children) ?? (
              <Typography as="span" variant="inherit" m={0}>
                {label}
              </Typography>
            )}
          </Flex>
        ) : (
          <Flex
            as="span"
            flexDirection={anchor === 'right' ? 'row-reverse' : 'row'}
            alignItems="center"
            gap={2}
            // Nothing wraps now, so mid-transition the content is wider than the rail.
            // Left shrinkable, the flex line would compress and squeeze `Icon` - which
            // sets width/height but no flex-shrink - off its position. Pinned, the
            // content keeps its natural width and Sidebar's overflowX clips it instead.
            flexShrink={0}
          >
            <Icon name={icon} size="1.25rem" color="inherit" />
            {isOpen &&
              ((ownsPanel ? null : children) ?? (
                <Typography as="span" variant="inherit" m={0}>
                  {label}
                </Typography>
              ))}
          </Flex>
        )}
      </SidebarItemRoot>
      {/* Ported rather than lifted, so the panel's content stays declared -
          and mounted - here: the context, state, and handlers it closes over are
          this item's, however deeply the item itself is nested in the rail. */}
      {isPorting && panelNode && <Portal container={panelNode}>{children}</Portal>}
    </>
  )
}
