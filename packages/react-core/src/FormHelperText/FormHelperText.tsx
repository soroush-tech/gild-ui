'use client'

import { useContext, useEffect } from 'react'
import { formHelperTextStyles, resolveFormHelperText } from '@gild-ui/shared/styles/FormHelperText'
import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import { Typography } from '../Typography'
import { FormControlContext } from '../FormControl/FormControlContext'
import { FormContext } from '../Form/FormContext'
import type { FormHelperTextProps } from './FormHelperText.types'

export type { FormHelperTextProps } from './FormHelperText.types'

// Named styled root - theme-customizable via
// `theme.components.FormHelperText.styleOverrides.root`.
const FormHelperTextRoot = styled(Typography, {
  name: 'FormHelperText',
  label: 'FormHelperText',
})(formHelperTextStyles)

/**
 * Helper or error text for a field. Reads its id and error state from
 * FormControl context and registers its presence so the control can point
 * `aria-describedby` at it only while it is rendered.
 */
export function FormHelperText({
  children,
  error,
  id,
  role,
  color,
  style,
  className,
  ...rest
}: Readonly<FormHelperTextProps>) {
  const control = useContext(FormControlContext)
  const form = useContext(FormContext)
  // Error color always wins; otherwise explicit color, then per-field/form `textColor`, then secondary.
  const text = resolveFormHelperText({ error, id, role, color }, control, form)

  const setHasHelperText = control?.setHasHelperText
  useEffect(() => {
    setHasHelperText?.(true)
    return () => setHasHelperText?.(false)
  }, [setHasHelperText])

  return (
    <FormHelperTextRoot
      as="p"
      id={text.id}
      variant="caption"
      role={text.role}
      {...rest}
      // Merged, not passed as they are: `@gild-ui/react-native` compiles this source in, and its
      // `#overrides` types the record as an open one, which an element typed over the web engine takes.
      {...mergeOverrides({ style, className })}
      color={text.color}
    >
      {children}
    </FormHelperTextRoot>
  )
}
