'use client'

import { useContext, useEffect, type ComponentType } from 'react'
import { formLabelStyles, resolveFormLabel } from '@gild-ui/shared/styles/FormLabel'
import { styled } from '@gild-ui/react-core/style/styled'
import { Typography, type TypographyProps } from '@gild-ui/react-core/Typography'
import { FormControlContext } from '@gild-ui/react-core/FormControl/FormControlContext'
import { FormContext } from '@gild-ui/react-core/Form/FormContext'
import type { FormLabelProps } from '@gild-ui/react-core/FormLabel/FormLabel.types'

export type { FormLabelProps } from '@gild-ui/react-core/FormLabel/FormLabel.types'

// Typography forwards unknown DOM attributes but does not declare `htmlFor` (a label-only
// attribute) in its props. Render it through this alias so `htmlFor` type-checks.
const LabelTypography = Typography as ComponentType<TypographyProps & { htmlFor?: string }>

// Named styled root - theme-customizable via
// `theme.components.FormLabel.styleOverrides.root`.
const FormLabelRoot = styled(LabelTypography, {
  name: 'FormLabel',
  label: 'FormLabel',
})(formLabelStyles)

/**
 * Renders a `<label>` linked to the control via `htmlFor`, reading the id and
 * `required` flag from FormControl context. All Typography props pass through,
 * so callers can restyle freely while keeping the wiring automatic.
 */
export function FormLabel({
  children,
  required,
  htmlFor,
  id,
  color,
  ...rest
}: Readonly<FormLabelProps>) {
  const control = useContext(FormControlContext)
  const form = useContext(FormContext)
  // Explicit props win, then the field, then the form.
  const label = resolveFormLabel({ required, htmlFor, id, color }, control, form)
  // Registers the id it renders, so a group control names itself by it only while it is rendered.
  const setLabelId = control?.setLabelId
  const renderedId = label.id
  useEffect(() => {
    if (!setLabelId || !renderedId) return undefined
    setLabelId(renderedId)
    return () => setLabelId(null)
  }, [setLabelId, renderedId])

  return (
    <FormLabelRoot
      as="label"
      id={renderedId}
      htmlFor={label.htmlFor}
      variant="body2"
      {...rest}
      color={label.color}
    >
      {children}
      {label.isRequired ? ' *' : ''}
    </FormLabelRoot>
  )
}
