'use client'

import { useId, useMemo, useState } from 'react'
import { formControlIds, formControlLayout } from '@gild-ui/shared/styles/FormControl'
import { Flex } from '../Flex'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { FormControlContext } from './FormControlContext'
import type { FormControlProps } from '@gild-ui/react-core/FormControl/FormControl.types'

// Named styled root - theme-customizable via `theme.components.FormControl.styleOverrides.root`.
const FormControlRoot = styled(Flex, { name: 'FormControl', label: 'FormControl' })()

/**
 * Groups a label, a control and a helper text and shares their state via context. Works standalone (no
 * parent Form) and generates the ids that link them: the web's `htmlFor` and `aria-describedby`, and on
 * a phone the label's and the helper's text, which the control gives its screen reader. Its props are
 * `@gild-ui/react`'s.
 */
export function FormControl({
  children,
  id,
  error,
  disabled,
  required,
  size,
  fullWidth,
  color,
  textColor,
  style,
  className,
  ...viewProps
}: Readonly<FormControlProps>) {
  const generatedId = useId()
  const resolvedId = id ?? generatedId
  const { helperId, labelId } = formControlIds(resolvedId)
  const [hasHelperText, setHasHelperText] = useState(false)
  const [registeredLabelId, setRegisteredLabelId] = useState<string | null>(null)
  const [labelText, setLabelText] = useState<string | undefined>(undefined)
  const [helperText, setHelperText] = useState<string | undefined>(undefined)

  const value = useMemo(
    () => ({
      id: resolvedId,
      helperId,
      labelId,
      registeredLabelId,
      setLabelId: setRegisteredLabelId,
      error,
      disabled,
      required,
      size,
      fullWidth,
      color,
      textColor,
      hasHelperText,
      setHasHelperText,
      labelText,
      setLabelText,
      helperText,
      setHelperText,
    }),
    [
      resolvedId,
      helperId,
      labelId,
      registeredLabelId,
      error,
      disabled,
      required,
      size,
      fullWidth,
      color,
      textColor,
      hasHelperText,
      labelText,
      helperText,
    ]
  )

  return (
    <FormControlContext.Provider value={value}>
      <FormControlRoot
        // The label, the control and the helper text in a column (see `formControlLayout`).
        {...formControlLayout(fullWidth)}
        {...mergeOverrides({ style, className })}
        {...viewProps}
      >
        {children}
      </FormControlRoot>
    </FormControlContext.Provider>
  )
}
