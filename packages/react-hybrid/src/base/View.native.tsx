import { View } from 'react-native'
import { withLayout } from './layout'
import type { Base, BaseViewProps } from './types'

/** A box: the platform's view. */
export const BaseView = withLayout(View) as unknown as Base<BaseViewProps>
