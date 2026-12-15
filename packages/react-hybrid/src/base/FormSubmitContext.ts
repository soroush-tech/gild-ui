import { createContext } from 'react'

// A phone has no form element and no submit event: its `FormHost` gives the controls in it their form's
// submit through this context, and a submit button calls it when it is pressed. On the web the form
// element submits itself, and no host provides it: a button that calls it there calls nothing.

/** What a control in a form calls to submit it. */
export interface FormSubmit {
  /** Submits the form, with the press that asked for it. */
  submit: (event: unknown) => void
}

/** The submit of the form around a control on a phone, or `null` (always on the web, where the form submits itself). */
export const FormSubmitContext = createContext<FormSubmit | null>(null)
