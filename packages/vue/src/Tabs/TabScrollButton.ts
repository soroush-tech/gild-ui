import { defineComponent, h, inject, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { dir } from '@umber-style/rtl'
import { getEnclosedPieceStyle } from '@gild-ui/shared/styles/Tabs'
import {
  TAB_SCROLL_CHEVRONS,
  tabScrollButtonShouldForwardProp,
  tabScrollButtonStyles,
  type TabScrollButtonStyleProps,
} from '@gild-ui/shared/styles/TabScrollButton'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import { TabsContext } from './TabsContext'
import type {
  TabScrollButtonEmits,
  TabScrollButtonProps,
  TabScrollButtonSlots,
} from './TabScrollButton.types'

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
 * `slots: { scrollButton }`, given these same props.
 */
export const TabScrollButton = defineComponent<
  TabScrollButtonProps,
  TabScrollButtonEmits,
  string,
  SlotsType<TabScrollButtonSlots>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('TabScrollButton')
    // Inside a Tabs it takes the row's look; alone, a plain button.
    const tabsContext = inject(TabsContext, null)
    return () => {
      const tabs = tabsContext?.value
      // As a tab's, its own value wins: its stretch of the divider follows the row's line, the
      // chevron the row's text color.
      const color = props.color ?? defaults.value.color ?? tabs?.selectedColor
      const textColor =
        props.textColor ??
        tabs?.rowProps.textColor ??
        defaults.value.textColor ??
        tabs?.textColor ??
        'primary'
      const orientation = props.orientation ?? (tabs?.isVertical ? 'vertical' : 'horizontal')
      const divider = tabs
        ? getEnclosedPieceStyle(
            theme.value,
            { variant: tabs.variant, color: color!, orientation, hasDivider: tabs.hasDivider },
            { dir }
          )
        : {}
      return h(
        TabScrollButtonRoot,
        {
          ...attrs,
          type: 'button',
          'aria-hidden': true,
          tabindex: -1,
          disabled: props.disabled,
          isVertical: orientation === 'vertical',
          textColor,
          isHidden: props.isHidden ?? false,
          shouldShowOnMobile: tabs?.shouldShowScrollButtonsOnMobile ?? false,
          divider,
          'data-scroll-direction': props.direction,
          style: props.style,
          onClick: (event: MouseEvent) => emit('click', event),
        },
        () =>
          slots.default?.() ??
          h(Icon, {
            name: TAB_SCROLL_CHEVRONS[orientation][props.direction],
            size: 'sm',
            color: 'inherit',
          })
      )
    }
  },
  {
    name: 'TabScrollButton',
    inheritAttrs: false,
    props: {
      direction: null,
      ...declare('orientation', 'color', 'textColor', 'style'),
      disabled: flag,
      isHidden: flag,
    },
    emits: { click: () => true },
    slots: {},
  }
)
