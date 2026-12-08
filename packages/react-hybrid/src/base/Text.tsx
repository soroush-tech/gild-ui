import { styled, type WebStyleObject } from 'umber-style/react'
import { withLayout } from './layout'
import type { Base, BaseTextProps } from './types'

/** What `lines` draws: one line with an ellipsis, or a clamp of several. */
const clamp = ({ lines }: { lines?: number }): WebStyleObject | null => {
  if (lines === undefined) return null
  if (lines === 1) return { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
  // A clamp of lines works in every browser only on the prefixed box, a value the engine's types do not list.
  return {
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: lines,
  } as unknown as WebStyleObject
}

/** A text: a `span` on the web, or the tag `as` names. */
export const BaseText = withLayout(styled('span', { label: 'Text' })(clamp)) as Base<BaseTextProps>
