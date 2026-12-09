import type { ReactNode, SyntheticEvent } from 'react'
import type { StyleOverride } from '#overrides'
import type { FormOwnProps } from '@gild-ui/shared/props/Form'

export type { FormOwnerState, FormSlot, FormThemeConfig } from '@gild-ui/shared/props/Form'

export interface FormProps extends FormOwnProps {
  children: ReactNode
  onSubmit?: (event: SyntheticEvent<HTMLFormElement>) => void
  id?: string
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  /** Skips native browser validation so field-level validation owns the UX. */
  noValidate?: boolean
  'data-testid'?: string
}
