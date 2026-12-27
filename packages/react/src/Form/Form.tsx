'use client'

import { useMemo } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { FormContext } from '@gild-ui/react-core/Form/FormContext'
import type { FormProps } from '@gild-ui/react-core/Form/Form.types'

// Named styled root - the `<form>` element is theme-customizable via
// `theme.components.Form.styleOverrides.root`.
const FormRoot = styled('form', { name: 'Form', label: 'Form' })()

/**
 * Renders a `<form>` and provides form-wide defaults via FormContext - the lowest
 * priority in the override chain (FormControl and explicit control props win).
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
      <FormRoot style={style} className={className} onSubmit={onSubmit} {...rest}>
        {children}
      </FormRoot>
    </FormContext.Provider>
  )
}
