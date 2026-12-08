import { styled } from 'umber-style/react'
import type { Base, BasePressableProps } from './types'

/** What can be pressed: a `button` on the web, or the tag `as` names. */
export const BasePressable = styled('button', { label: 'Pressable' })() as Base<BasePressableProps>
