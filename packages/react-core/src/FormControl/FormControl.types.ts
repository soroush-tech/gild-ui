import type { ReactNode } from 'react'
import type { FormControlOwnProps } from '@gild-ui/shared/props/FormControl'
import type { ViewProps } from '../View/View.types'

export type {
  FormControlOwnerState,
  FormControlSlot,
  FormControlThemeConfig,
} from '@gild-ui/shared/props/FormControl'

export interface FormControlProps
  extends Omit<ViewProps, 'color' | keyof FormControlOwnProps>, FormControlOwnProps {
  children: ReactNode
}
