import { styled } from 'umber-style/react'
import { withLayout } from './layout'
import type { Base, BaseViewProps } from './types'

/** A box: a `div` on the web, or the tag `as` names. */
export const BaseView = withLayout(styled('div', { label: 'View' })()) as Base<BaseViewProps>
