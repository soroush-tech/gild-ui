import type { ReactNode } from 'react'
import type { FormHelperTextOwnProps } from '@gild-ui/shared/props/FormHelperText'
import type { TypographyProps } from '../Typography/Typography.types'

export type {
  FormHelperTextOwnerState,
  FormHelperTextSlot,
  FormHelperTextThemeConfig,
} from '@gild-ui/shared/props/FormHelperText'

export interface FormHelperTextProps extends TypographyProps, FormHelperTextOwnProps {
  children: ReactNode
}
