'use client'

import { useMemo } from 'react'
import { FormHost } from '../base'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { FormContext } from './FormContext'
import type { FormProps } from '@gild-ui/react-core/Form/Form.types'

// Named styled root - theme-customizable via `theme.components.Form.styleOverrides.root`. Its host is
// the web's `form`, or a phone's view with `role="form"` that gives the controls in it their submit.
const FormRoot = styled(FormHost, { name: 'Form', label: 'Form' })()

/**
 * Groups its fields and gives them form-wide defaults through `FormContext`, the lowest priority of the
 * chain (FormControl and a control's own props win), and their submit: the web's `form`, a phone's view.
 * Its props are `@gild-ui/react`'s.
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
  ...rest
}: Readonly<FormProps>) {
  const value = useMemo(
    () => ({ size, color, textColor, disabled, fullWidth }),
    [size, color, textColor, disabled, fullWidth]
  )

  return (
    <FormContext.Provider value={value}>
      <FormRoot onSubmit={onSubmit} {...rest} {...mergeOverrides({ style, className })}>
        {children}
      </FormRoot>
    </FormContext.Provider>
  )
}
