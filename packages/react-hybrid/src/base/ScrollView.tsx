import { styled } from 'umber-style/react'
import { withLayout } from './layout'
import type { Base, BaseScrollViewProps } from './types'

/** A box that scrolls what overflows it: down, or sideways when `horizontal`. */
export const BaseScrollView = withLayout(
  styled('div', { label: 'ScrollView' })(({ horizontal }: { horizontal?: boolean }) =>
    horizontal ? { overflowX: 'auto', overflowY: 'hidden' } : { overflow: 'auto' }
  )
) as Base<BaseScrollViewProps>
