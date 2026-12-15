import type { SyntheticEvent } from 'react'
import type { Base, BaseViewProps } from './types'

/** The props of `FormHost`: a view's, the submit listener and `noValidate`. */
export interface FormHostProps extends Omit<BaseViewProps, 'onSubmit'> {
  /** Called when the form is submitted: the web's submit event, or a phone's press that asked for it. */
  onSubmit?: (event: SyntheticEvent<HTMLFormElement>) => void
  /** Skips the browser's own validation, on the web; a phone has none. */
  noValidate?: boolean
}

/** The declared type of `FormHost`, on both platforms. */
export type FormHostComponent = Base<FormHostProps>
