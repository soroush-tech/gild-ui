'use client'

import { useContext } from 'react'
import {
  TAB_SCROLL_CHEVRONS,
  tabScrollButtonShouldForwardProp,
} from '@gild-ui/shared/styles/TabScrollButton'
import { BaseInline, BasePressable, select } from '#src/base'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { useTheme } from '#src/engine/styleEngine'
import { useDefaultProps } from '#src/hooks/useDefaultProps'
import { Icon } from '#src/Icon'
import { mergeOverrides } from '#src/style/overrides'
import { styled } from '#src/style/styled'
import { TabsContext } from '../TabsContext'
import {
  tabScrollButtonStyles,
  tabScrollChevronStyles,
  type TabScrollButtonStyleProps,
  type TabScrollChevronStyleProps,
} from './TabScrollButton.styles'
import type { TabScrollButtonProps } from '@gild-ui/react-core/Tabs/TabScrollButton/TabScrollButton.types'

const TabsScrollButtonRoot = styled(BasePressable, {
  name: 'Tabs',
  slot: 'scrollButton',
  label: 'TabsScrollButton',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'line' && tabScrollButtonShouldForwardProp(prop, isAttribute),
})<TabScrollButtonStyleProps>(...tabScrollButtonStyles)

// The button, under its own name as well: `theme.components.Tabs.styleOverrides.scrollButton` styles
// every scroll button of a row, `TabScrollButton`'s `root` after it, so the one that names the button
// wins.
const TabScrollButtonRoot = styled(TabsScrollButtonRoot, {
  name: 'TabScrollButton',
  label: 'TabScrollButton',
})()

const TabScrollChevron = styled(BaseInline, {
  label: 'TabScrollChevron',
  shouldForwardProp: (prop) => prop !== 'isVertical',
})<TabScrollChevronStyleProps>(tabScrollChevronStyles)

/**
 * The button that scrolls a row of tabs - a `Tabs` shows one at each end while its tabs overflow
 * (`overflowBehavior="scroll"`). Out of the tab order and hidden from assistive technology: the arrow
 * keys already reach every tab on the web, the screen reader's swipes on a phone. A `Tabs` takes another
 * in its place with `slots={{ scrollButton }}`, given these same props. Its props are
 * `@gild-ui/react`'s.
 */
export function TabScrollButton({
  direction,
  orientation,
  disabled = false,
  isHidden = false,
  textColor: textColorProp,
  onClick,
  children,
  className,
  style,
  color: colorProp,
  // Only `data-*` and `aria-*` are left: the button is its one element, so they are the button's.
  ...attributes
}: Readonly<TabScrollButtonProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('TabScrollButton')
  // Inside a Tabs it takes the row's look; alone, a plain button. As a tab's, its own value wins: its
  // stretch of an enclosed row's divider follows the row's line, the chevron the row's text colour.
  const tabs = useContext(TabsContext)
  const line =
    tabs?.variant === 'enclosed' && tabs.hasDivider
      ? theme.palette[colorProp ?? dp.color ?? tabs.selectedColor].main
      : undefined
  const textColor =
    textColorProp ?? tabs?.rowProps.textColor ?? dp.textColor ?? tabs?.textColor ?? 'primary'
  const resolved = orientation ?? (tabs?.isVertical ? 'vertical' : 'horizontal')
  const isVertical = resolved === 'vertical'
  const icon = lengthInPoints(theme.icon.sm)
  return (
    <TabScrollButtonRoot
      {...attributes}
      aria-hidden
      focusable={false}
      // A hidden button keeps its room: on a phone, unseen, it takes no press either.
      disabled={select({ web: disabled, native: disabled || isHidden })}
      isVertical={isVertical}
      textColor={textColor}
      isHidden={isHidden}
      line={line}
      shouldShowOnMobile={tabs?.shouldShowScrollButtonsOnMobile ?? false}
      data-scroll-direction={direction}
      hitSlop={isVertical ? touchSlop(icon, TOUCH_TARGET) : touchSlop(TOUCH_TARGET, icon)}
      {...mergeOverrides({ style, className })}
      onClick={onClick}
    >
      {children ?? (
        <TabScrollChevron isVertical={isVertical}>
          <Icon
            name={TAB_SCROLL_CHEVRONS[resolved][direction]}
            size="sm"
            color={disabled ? 'disabled' : textColor}
          />
        </TabScrollChevron>
      )}
    </TabScrollButtonRoot>
  )
}
