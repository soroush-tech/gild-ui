'use client'

import { useContext } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { dir } from '@umber-style/rtl'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Icon } from '#src/Icon'
import { TabsContext } from '@gild-ui/react-core/Tabs/TabsContext'
import { getEnclosedPieceStyle } from '@gild-ui/shared/styles/Tabs'
import {
  TAB_SCROLL_CHEVRONS,
  tabScrollButtonShouldForwardProp,
  tabScrollButtonStyles,
  type TabScrollButtonStyleProps,
} from '@gild-ui/shared/styles/TabScrollButton'
import type { TabScrollButtonProps } from '@gild-ui/react-core/Tabs/TabScrollButton/TabScrollButton.types'

export type {
  TabScrollButtonProps,
  TabScrollDirection,
} from '@gild-ui/react-core/Tabs/TabScrollButton/TabScrollButton.types'

const TabsScrollButtonRoot = styled('button', {
  name: 'Tabs',
  slot: 'scrollButton',
  label: 'TabsScrollButton',
  shouldForwardProp: tabScrollButtonShouldForwardProp,
})<TabScrollButtonStyleProps>(tabScrollButtonStyles({ dir }))

// The button, under its own name as well: `theme.components.Tabs.styleOverrides.scrollButton` styles
// every scroll button of a row, `TabScrollButton`'s `root` after it, so the one that names the button
// wins.
const TabScrollButtonRoot = styled(TabsScrollButtonRoot, {
  name: 'TabScrollButton',
  label: 'TabScrollButton',
})()

/**
 * @description The button that scrolls a row of tabs - a `Tabs` shows one at each end while its
 * tabs overflow (`overflowBehavior="scroll"`). Out of the tab order and hidden from assistive
 * technology: the arrow keys already reach every tab. A `Tabs` takes another in its place with
 * `slots={{ scrollButton }}`, given these same props.
 */
export function TabScrollButton({
  direction,
  orientation,
  disabled,
  isHidden = false,
  color: colorProp,
  textColor: textColorProp,
  onClick,
  children,
  className,
  style,
  // Only `data-*` and `aria-*` are left: the button is its one element, so they are the button's.
  ...attributes
}: Readonly<TabScrollButtonProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('TabScrollButton')
  // Inside a Tabs it takes the row's look; alone, a plain button. As a tab's, its own value wins:
  // its stretch of the divider follows the row's line, the chevron the row's text color.
  const tabs = useContext(TabsContext)
  const color = colorProp ?? dp.color ?? tabs?.selectedColor
  const textColor =
    textColorProp ?? tabs?.rowProps.textColor ?? dp.textColor ?? tabs?.textColor ?? 'primary'
  const resolvedOrientation = orientation ?? (tabs?.isVertical ? 'vertical' : 'horizontal')
  const divider = tabs
    ? getEnclosedPieceStyle(
        theme,
        {
          variant: tabs.variant,
          color: color!,
          orientation: resolvedOrientation,
          hasDivider: tabs.hasDivider,
        },
        { dir }
      )
    : {}
  return (
    <TabScrollButtonRoot
      {...attributes}
      type="button"
      aria-hidden
      tabIndex={-1}
      disabled={disabled}
      isVertical={resolvedOrientation === 'vertical'}
      textColor={textColor}
      isHidden={isHidden}
      shouldShowOnMobile={tabs?.shouldShowScrollButtonsOnMobile ?? false}
      divider={divider}
      data-scroll-direction={direction}
      style={style}
      className={className}
      onClick={onClick}
    >
      {children ?? (
        <Icon
          name={TAB_SCROLL_CHEVRONS[resolvedOrientation][direction]}
          size="sm"
          color="inherit"
        />
      )}
    </TabScrollButtonRoot>
  )
}
