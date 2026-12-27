'use client'

import { useContext, useEffect } from 'react'
import { resolveFormHelperText } from '@gild-ui/shared/styles/FormHelperText'
import { FormContext } from '../Form/FormContext'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFieldText } from '../FormControl/fieldText'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { formHelperTextStyles } from './FormHelperText.styles'
import type { FormHelperTextProps } from '@gild-ui/react-core/FormHelperText/FormHelperText.types'

// Named styled root - theme-customizable via `theme.components.FormHelperText.styleOverrides.root`.
const FormHelperTextRoot = styled(Typography, {
  name: 'FormHelperText',
  label: 'FormHelperText',
})(formHelperTextStyles)

/**
 * Helper or error text for a field. Reads its id and error state from FormControl context and registers
 * its presence, so the control points `aria-describedby` at it only while it is rendered, and its text,
 * which a phone's screen reader reads as the control's hint. Its props are `@gild-ui/react`'s.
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
  useFieldText(control?.setHelperText, children)

  return (
    <FormHelperTextRoot
      as="p"
      id={text.id}
      variant="caption"
      role={text.role}
      {...rest}
      {...mergeOverrides({ style, className })}
      color={text.color}
    >
      {children}
    </FormHelperTextRoot>
  )
}
