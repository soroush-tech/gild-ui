import { createElement, type ElementType } from 'react'
import { withLayout } from './layout'
import type { Base, BaseViewProps } from './types'

/**
 * A box: a `div` on the web, or the tag `as` names. It renders its element unstyled: `styled` writes a
 * component's styles in one rule and gives it the class.
 */
export const BaseView = withLayout(({ as = 'div', ...props }: { as?: ElementType }) =>
  createElement(as, props)
) as Base<BaseViewProps>
