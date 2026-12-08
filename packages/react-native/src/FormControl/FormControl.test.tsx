import { useContext, useEffect } from 'react'
import { render } from '@testing-library/react'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Form } from '../Form'
import { TextInput } from '../TextInput'
import { hostProps, painted } from '../../vitest.react-native'
import {
  FormControl,
  FormControlContext,
  useFormControl,
  type FormControlOverrides,
  type ResolvedFormControl,
} from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

// A field that shows what its control resolves for it.
function Field(own: Readonly<FormControlOverrides>) {
  return <output data-testid="resolved">{JSON.stringify(useFormControl(own))}</output>
}
const resolvedOf = (): ResolvedFormControl =>
  JSON.parse([...document.querySelectorAll('[data-testid="resolved"]')].at(-1)?.textContent ?? '')

// A helper text and a label that say they are rendered, as FormHelperText and FormLabel do.
function Parts() {
  const control = useContext(FormControlContext)
  useEffect(() => {
    control?.setHasHelperText(true)
    control?.setLabelId(control.labelId)
  }, [control])
  return null
}

describe('FormControl', () => {
  it('is a column of the platform View, its controls at their own width', () => {
    renderThemed(<FormControl data-testid="field">{null}</FormControl>)
    expect(painted('field')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
    })
  })

  it('fills its row when full width', () => {
    renderThemed(
      <FormControl data-testid="field" fullWidth>
        {null}
      </FormControl>
    )
    expect(painted('field')).toMatchObject({ width: '100%', alignItems: 'stretch' })
  })

  it('gives its fields its state', () => {
    renderThemed(
      <FormControl
        id="email"
        error
        disabled
        required
        size="lg"
        fullWidth
        color="secondary"
        textColor="secondary"
      >
        <Field />
      </FormControl>
    )
    expect(resolvedOf()).toEqual({
      id: 'email',
      error: true,
      disabled: true,
      required: true,
      size: 'lg',
      fullWidth: true,
      color: 'secondary',
      textColor: 'secondary',
      'aria-describedby': undefined,
      labelId: undefined,
    })
  })

  it('makes an id of its own, and names the helper text and the label once they are rendered', () => {
    renderThemed(
      <FormControl>
        <Field />
        <Parts />
      </FormControl>
    )
    const resolved = resolvedOf()
    expect(resolved.id).toEqual(expect.any(String))
    expect(resolved['aria-describedby']).toBe(`${resolved.id}-helper`)
    expect(resolved.labelId).toBe(`${resolved.id}-label`)
  })

  it('wins over the form, loses to the field own props, and takes the theme defaults', () => {
    renderThemed(
      <Form size="sm" disabled color="secondary">
        <FormControl size="lg" error>
          <Field error={false} color="primary" />
        </FormControl>
      </Form>
    )
    expect(resolvedOf()).toMatchObject({
      size: 'lg',
      disabled: true,
      error: false,
      color: 'primary',
    })
    renderThemed(<Field />, createTheme(darkTheme, { defaults: { size: 'sm' } }))
    expect(resolvedOf()).toMatchObject({ size: 'sm', disabled: false })
  })

  it('gives a TextInput in it its id and its state', () => {
    renderThemed(
      <FormControl id="email" disabled>
        <TextInput data-testid="input" />
      </FormControl>
    )
    expect(hostProps('input')).toMatchObject({ id: 'email', editable: false })
  })

  it('takes a style, its view props and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { FormControl: { styleOverrides: { root: { backgroundColor: 'red' } } } }
    )
    renderThemed(
      <FormControl data-testid="field" style={sheet.own} m={2}>
        {null}
      </FormControl>,
      themes.light
    )
    expect(painted('field')).toMatchObject({ opacity: 0.5, backgroundColor: 'red', margin: 16 })
  })
})
