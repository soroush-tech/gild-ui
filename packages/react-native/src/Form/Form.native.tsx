import { useMemo, type SyntheticEvent } from 'react'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { FormContext } from '@gild-ui/react-core/Form/FormContext'
import type { FormProps } from '@gild-ui/react-core/Form/Form.types'
import { FormSubmitContext } from './FormSubmitContext'

// The phone's Form, over the same props as the web's. A phone has no form element: this one is a
// `View` that groups its fields - it gives them the form's defaults through `FormContext`, as the
// web's does - and their submit: a `Button` in it, unless its `type` is `'button'` or `'reset'`, calls
// `onSubmit` when it is pressed, as a press of a submit button does on the web. There is no browser
// validation to skip (`noValidate`) and no default to prevent.

// Named styled root - theme-customizable via `theme.components.Form.styleOverrides.root`.
const FormRoot = styled('div', { name: 'Form', label: 'Form' })()

/**
 * Groups its fields and provides form-wide defaults via FormContext - the lowest priority in the
 * override chain (FormControl and explicit control props win) - and their submit.
 */
export function Form({
  children,
  onSubmit,
  size,
  color,
  textColor,
  disabled,
  fullWidth,
  className,
  style,
  noValidate: _noValidate,
  ...rest
}: Readonly<FormProps>) {
  const value = useMemo(
    () => ({ size, color, textColor, disabled, fullWidth }),
    [size, color, textColor, disabled, fullWidth]
  )
  // The submit gets the press that asked for it, in place of the web's submit event.
  const submit = useMemo(
    () => ({ submit: (event: unknown) => onSubmit?.(event as SyntheticEvent<HTMLFormElement>) }),
    [onSubmit]
  )

  return (
    <FormContext.Provider value={value}>
      <FormSubmitContext.Provider value={submit}>
        <FormRoot role="form" {...rest} {...mergeOverrides({ style, className })}>
          {children}
        </FormRoot>
      </FormSubmitContext.Provider>
    </FormContext.Provider>
  )
}
