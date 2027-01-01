import { animated as driver } from '@umber-style/react-native/animated'
import type { AnimatedDriver } from './types'

/** The motion driver of the binding for phones: it runs the transitions through react-native-reanimated. */
export const animated: AnimatedDriver | undefined = driver
