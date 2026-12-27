import { useContext, useEffect } from 'react'
import { resolveFormLabel } from '@gild-ui/shared/styles/FormLabel'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { Typography } from '@gild-ui/react-core/Typography'
import { FormControlContext } from '@gild-ui/react-core/FormControl'
import { FormContext } from '@gild-ui/react-core/Form/FormContext'
import type { FormLabelProps } from '@gild-ui/react-core/FormLabel/FormLabel.types'

// The phone's FormLabel, over the same props as the web's: the web's `Typography` (a platform `Text`)
// above its control. A phone has no `<label for>`: the label takes the field's label id as its `id`
// (the platform's `nativeID`), which a control names with `aria-labelledby`, and gives its FormControl
// that id while it is rendered. A `Text` is a line of its own already: the web's `display: block` is
// not written.

// Named styled root - theme-customizable via `theme.components.FormLabel.styleOverrides.root`.
const FormLabelRoot = styled(Typography, { name: 'FormLabel', label: 'FormLabel' })(
  ({ theme }: { theme: StyleTheme }) => ({ marginBottom: theme.space[0.5] })
)

/**
 * @description The label of a field: its text, ending in ` *` when the field is required, in the
 * field's text color, named by the field's label id.
 */
export function FormLabel({
  children,
  required,
  // The control is named the other way round on a phone: accepted and not used.
  htmlFor: _htmlFor,
  id,
  color,
  style,
  className,
  ...rest
}: Readonly<FormLabelProps>) {
  const control = useContext(FormControlContext)
  const form = useContext(FormContext)
  // Explicit props win, then the field, then the form.
  const label = resolveFormLabel({ required, id, color }, control, form)
  // Registers the id it renders, so a control names itself by it only while it is rendered.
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
      variant="body2"
      {...rest}
      {...mergeOverrides({ style, className })}
      color={label.color}
    >
      {children}
      {label.isRequired ? ' *' : ''}
    </FormLabelRoot>
  )
}
