import type { Ref } from 'react'
import { ScrollView } from 'react-native'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  scrollAreaShouldForwardProp,
  scrollAreaSystemProps,
} from '@gild-ui/shared/styles/ScrollArea'
import type { ScrollAreaProps } from '@gild-ui/react-core/ScrollArea/ScrollArea.types'

// The phone's ScrollArea, over the same props as the web's: the platform's `ScrollView`, whose
// scrollbar is the platform's own - thin, drawn over the content while it scrolls, and gone after, as
// the web's overlay is - so the tracks and thumbs the web draws are left to the web (`slotProps.track`
// and `thumb` are accepted and not used). `axes="x"` is a horizontal scroll view, `'both'` a vertical
// one around a horizontal one. A phone has no tab order: `tabIndex` is accepted and not used.

// The frame: it grows in its container, as the web's does, and takes the space and size props.
const ScrollAreaRoot = styled('div', {
  name: 'ScrollArea',
  label: 'ScrollArea',
  shouldForwardProp: scrollAreaShouldForwardProp,
  systemProps: scrollAreaSystemProps,
})({ flexGrow: 1, flexShrink: 1, minWidth: 0, minHeight: 0 })

// The box that scrolls: as long as its content, and no longer than the frame.
const ScrollAreaViewport = styled(ScrollView, {
  name: 'ScrollArea',
  slot: 'viewport',
  label: 'ScrollAreaViewport',
})({ flexGrow: 0, flexShrink: 1 })

/**
 * A scrolling area: the platform's scroll view, with the platform's scrollbar. The content is what
 * scrolls; `axes` says which ways.
 */
export function ScrollArea({
  children,
  axes: axesProp,
  viewportRef,
  tabIndex: _tabIndex,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<ScrollAreaProps>) {
  // `data-*` and `aria-*` go to the scroll view, the box the user works; the space and size props,
  // `style` and `className` to the frame.
  const [attributes, layoutProps] = splitAttributes(rest)
  const dp = useDefaultProps('ScrollArea')
  const axes = axesProp ?? dp.axes ?? 'y'
  const isAcross = axes === 'x'
  return (
    <ScrollAreaRoot {...mergeOverrides(slotProps?.root, { style, className })} {...layoutProps}>
      <ScrollAreaViewport
        {...mergeOverrides(slotProps?.viewport)}
        {...attributes}
        ref={viewportRef as Ref<never>}
        horizontal={isAcross}
        showsVerticalScrollIndicator={!isAcross}
        showsHorizontalScrollIndicator={isAcross}
        role={ariaLabel || ariaLabelledby ? 'region' : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
      >
        {axes === 'both' ? (
          <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator>
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </ScrollAreaViewport>
    </ScrollAreaRoot>
  )
}
