import { createContext } from 'react'

// A phone has no form element and no submit event: the phone's `Form` gives the controls in it its
// submit through this context, and a `Button` in it calls it when it is pressed.

/** What a control in a `Form` calls to submit it. */
export interface FormSubmit {
  submit: (event: unknown) => void
}

/** The submit of the form around a control, or `null` outside a form. */
export const FormSubmitContext = createContext<FormSubmit | null>(null)
