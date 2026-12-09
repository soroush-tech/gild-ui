import { createElement, type ElementType } from 'react'
import { withLayout } from './layout'
import type { Base, BaseTextProps } from './types'

/**
 * A text: a `span` on the web, or the tag `as` names. It renders its element unstyled: what `lines`
 * draws is a style of the web's `platformOptions`, which `styled` writes first.
 */
export const BaseText = withLayout(
  ({ as = 'span', lines: _lines, ...props }: { as?: ElementType; lines?: number }) =>
    createElement(as, props)
) as Base<BaseTextProps>
