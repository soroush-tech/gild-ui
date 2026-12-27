import type { ReactNode } from 'react'
import type { FormLabelOwnProps } from '@gild-ui/shared/props/FormLabel'
import type { TypographyProps } from '../Typography/Typography.types'

export type {
  FormLabelOwnerState,
  FormLabelSlot,
  FormLabelThemeConfig,
} from '@gild-ui/shared/props/FormLabel'

export interface FormLabelProps extends TypographyProps, FormLabelOwnProps {
  children: ReactNode
}
