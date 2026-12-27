'use client'

import { useId, useMemo, useState } from 'react'
import { formControlIds, formControlLayout } from '@gild-ui/shared/styles/FormControl'
import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import { Flex, type FlexProps } from '../Flex'
import { FormControlContext } from './FormControlContext'
import type { FormControlProps } from './FormControl.types'

export type { FormControlProps } from './FormControl.types'

// Named styled root - theme-customizable via
// `theme.components.FormControl.styleOverrides.root`.
const FormControlRoot = styled(Flex, { name: 'FormControl', label: 'FormControl' })<FlexProps>()

/**
 * Groups a label, control, and helper text and shares their state via context.
 * Works standalone (no parent Form) and auto-generates the id wiring so
 * `htmlFor` / `aria-describedby` link without manual coordination.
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
    ]
  )

  return (
    <FormControlContext.Provider value={value}>
      <FormControlRoot
        // The label, the control and the helper text in a column (see `formControlLayout`).
        {...formControlLayout(fullWidth)}
        // Merged, not passed as they are: `@gild-ui/react-native` shares this source, and its `#overrides`
        // types the record as an open one, which an element typed over the web engine takes.
        {...mergeOverrides({ style, className })}
        {...viewProps}
      >
        {children}
      </FormControlRoot>
    </FormControlContext.Provider>
  )
}
