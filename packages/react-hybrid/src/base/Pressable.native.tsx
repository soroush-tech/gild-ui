import { Pressable } from 'react-native'
import type { Base, BasePressableProps } from './types'

/**
 * What can be pressed: the platform's `Pressable` itself, never a component around it, so the engine
 * knows it and gives a style its pressed state.
 */
export const BasePressable = Pressable as unknown as Base<BasePressableProps>
