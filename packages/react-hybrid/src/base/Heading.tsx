import { createElement } from 'react'
import { withLayout } from './layout'
import type { Base, BaseHeadingProps } from './types'

/**
 * A heading that holds other elements (a button): the web's `h1`..`h6` of its `aria-level`, which the
 * tag says, so the attribute is left out. It renders its element unstyled, as `BaseView` does.
 */
export const BaseHeading = withLayout(
  ({ 'aria-level': level = 2, as: _as, ...props }: Record<string, unknown>) =>
    createElement(`h${String(level)}`, props)
) as Base<BaseHeadingProps>
