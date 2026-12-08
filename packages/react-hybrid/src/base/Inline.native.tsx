import { BaseView } from './View'
import type { Base, BaseViewProps } from './types'

/** A box that may sit in a line of text: a phone has no lines of boxes, so it is the platform's view. */
export const BaseInline: Base<BaseViewProps> = BaseView
