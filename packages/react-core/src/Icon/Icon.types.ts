import type { SVGProps } from 'react'
import type { StyleOverride } from '#overrides'
import type { IconOwnProps } from '@gild-ui/shared/props/Icon'

export type { IconOwnerState, IconSlot, IconThemeConfig } from '@gild-ui/shared/props/Icon'

export interface IconProps
  extends
    Omit<
      SVGProps<SVGSVGElement>,
      'color' | 'ref' | 'width' | 'height' | 'display' | 'overflow' | 'style' | 'name'
    >,
    IconOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}
