import { ScrollView } from 'react-native'
import { withLayout } from './layout'
import type { Base, BaseScrollViewProps } from './types'

/** A box that scrolls what overflows it: the platform's scroll view. */
export const BaseScrollView = withLayout(ScrollView) as unknown as Base<BaseScrollViewProps>
