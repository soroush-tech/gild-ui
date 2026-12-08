import { createElement } from 'react'
import { BaseView } from './View'
import type { Base, BaseHeadingProps } from './types'

/**
 * A heading that holds other elements (a button): a phone's heading tag is a text, which cannot hold a
 * button, so it is a view the screen reader is told is a heading of its `aria-level`.
 */
export const BaseHeading: Base<BaseHeadingProps> = ({ role = 'heading', ...props }) =>
  createElement(BaseView, { ...props, role })
