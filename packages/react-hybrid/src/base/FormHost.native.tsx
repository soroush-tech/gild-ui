import { createElement, useMemo, type SyntheticEvent } from 'react'
import { styled } from '../style/styled'
import { FormSubmitContext } from './FormSubmitContext'
import type { FormHostComponent, FormHostProps } from './FormHost.types'
import { BaseView } from './View'

// A phone has no form element and no submit event: the form is a view with `role="form"` that gives
// the controls in it their submit through `FormSubmitContext`, which a submit button calls when it is
// pressed. There is no browser validation to skip (`noValidate`).
const FormView = styled(BaseView, { label: 'Form' })()

function PhoneForm({ onSubmit, noValidate: _noValidate, ...props }: FormHostProps) {
  // The submit gets the press that asked for it, in place of the web's submit event.
  const submit = useMemo(
    () => ({
      submit: (event: unknown) => onSubmit?.(event as SyntheticEvent<HTMLFormElement>),
    }),
    [onSubmit]
  )
  return createElement(
    FormSubmitContext.Provider,
    { value: submit },
    createElement(FormView, { role: 'form', ...props })
  )
}

/** A form: a view with `role="form"`, giving the controls in it their submit. */
export const FormHost = PhoneForm as FormHostComponent
