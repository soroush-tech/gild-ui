import { createElement, type ElementType } from 'react'
import { withLayout } from './layout'
import type { Base, BaseViewProps } from './types'

/**
 * A box that may sit in a line of text: a `span` on the web (a `div` is not allowed in a paragraph or a
 * button), or the tag `as` names. It takes what `BaseView` takes, and renders its element unstyled too.
 */
export const BaseInline = withLayout(({ as = 'span', ...props }: { as?: ElementType }) =>
  createElement(as, props)
) as Base<BaseViewProps>
