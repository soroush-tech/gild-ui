import type { PressableProps } from 'react-native'
import { useContext } from 'react'
import { at, state } from '@umber-style/react-native'
import { dir } from '@umber-style/rtl'
import {
  TAB_SCROLL_CHEVRONS,
  tabScrollButtonShouldForwardProp,
} from '@gild-ui/shared/styles/TabScrollButton'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { TabsContext } from '@gild-ui/react-core/Tabs/TabsContext'
import type { TabScrollButtonProps } from '@gild-ui/react-core/Tabs/TabScrollButton/TabScrollButton.types'
import { Icon } from '../Icon'

// The phone's TabScrollButton, over the same props as the web's: a platform `Pressable` with a chevron,
// hidden from the screen reader (it reaches every tab by swiping). A phone draws no stretch of an
// enclosed divider here (the row draws its whole line). A row's chevrons turn right to left, as
// every chevron of a phone does: `dir()`, which `rtl()` of `configure` reads under a `Direction`.

interface Look {
  isVertical: boolean
  isHidden: boolean
}

const TabsScrollButtonRoot = styled('button', {
  name: 'Tabs',
  slot: 'scrollButton',
  label: 'TabsScrollButton',
  shouldForwardProp: tabScrollButtonShouldForwardProp,
})<Look & Pick<PressableProps, 'hitSlop'>>(({ isVertical, isHidden }: Look) => ({
  ...at(state('pressed'), {}),
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  flexShrink: 0,
  alignSelf: 'stretch' as const,
  // A fingertip along the row; its `hitSlop` makes it one across it.
  ...(isVertical ? { minHeight: TOUCH_TARGET } : { minWidth: TOUCH_TARGET }),
  // Hidden, it keeps its room.
  opacity: isHidden ? 0 : 1,
  ...at(state('pressed'), { opacity: isHidden ? 0 : 0.6 }),
}))

// The chevron of a row, mirrored right to left; a column's points up and down in both directions.
const TabScrollChevron = styled('div', {
  label: 'TabScrollChevron',
  shouldForwardProp: (prop) => prop !== 'isVertical',
})(({ isVertical }: { isVertical: boolean }) =>
  isVertical ? {} : { transform: dir({ rtl: 'scaleX(-1)' }) }
)

// The button, under its own name as well, as on the web: `TabScrollButton`'s `root` wins over
// `theme.components.Tabs.styleOverrides.scrollButton`.
const TabScrollButtonRoot = styled(TabsScrollButtonRoot, {
  name: 'TabScrollButton',
  label: 'TabScrollButton',
})()

/**
 * @description The button that scrolls a row of tabs a view's worth - a `Tabs` shows one at each end
 * when asked to (`shouldShowScrollButtonsOnMobile`).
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
  // Its stretch of an enclosed divider: the row draws the whole line on a phone.
  color: _color,
  ...attributes
}: Readonly<TabScrollButtonProps>) {
  const dp = useDefaultProps('TabScrollButton')
  const tabs = useContext(TabsContext)
  const textColor =
    textColorProp ?? tabs?.rowProps.textColor ?? dp.textColor ?? tabs?.textColor ?? 'primary'
  const resolved = orientation ?? (tabs?.isVertical ? 'vertical' : 'horizontal')
  const icon = lengthInPoints(useTheme().icon.sm)
  return (
    <TabScrollButtonRoot
      {...attributes}
      aria-hidden
      disabled={disabled || isHidden}
      isVertical={resolved === 'vertical'}
      isHidden={isHidden}
      hitSlop={
        resolved === 'vertical' ? touchSlop(icon, TOUCH_TARGET) : touchSlop(TOUCH_TARGET, icon)
      }
      {...mergeOverrides({ style, className })}
      onClick={onClick}
    >
      {children ?? (
        <TabScrollChevron isVertical={resolved === 'vertical'}>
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
