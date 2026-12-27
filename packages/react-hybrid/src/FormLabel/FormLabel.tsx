'use client'

import { useContext, useEffect, type ComponentType } from 'react'
import { resolveFormLabel } from '@gild-ui/shared/styles/FormLabel'
import { FormContext } from '../Form/FormContext'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFieldText } from '../FormControl/fieldText'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { formLabelStyles } from './FormLabel.styles'
import type { TypographyProps } from '@gild-ui/react-core/Typography/Typography.types'
import type { FormLabelProps } from '@gild-ui/react-core/FormLabel/FormLabel.types'

// Typography forwards unknown attributes of the web but does not declare `htmlFor` (a label-only
// attribute): rendered through this alias so `htmlFor` type-checks. A phone has no `for` and drops it.
const LabelTypography = Typography as ComponentType<TypographyProps & { htmlFor?: string }>

// Named styled root - theme-customizable via `theme.components.FormLabel.styleOverrides.root`.
const FormLabelRoot = styled(LabelTypography, { name: 'FormLabel', label: 'FormLabel' })(
  formLabelStyles
)

/**
 * The label of a field: a `<label>` linked to the control by `htmlFor` on the web, a text on a phone,
 * which gives its FormControl its id and its text for the control's screen reader. It reads the id, the
 * `required` flag and the text color of its field. Its props are `@gild-ui/react`'s.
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
  // Registers the id it renders, so a control names itself by it only while it is rendered.
  const setLabelId = control?.setLabelId
  const renderedId = label.id
  useEffect(() => {
    if (!setLabelId || !renderedId) return undefined
    setLabelId(renderedId)
    return () => setLabelId(null)
  }, [setLabelId, renderedId])
  useFieldText(control?.setLabelText, children)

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
