import { useContext } from 'react'
import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Form } from '../Form'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '../Typography'
import { FormControl, FormControlContext, useFormControl } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.4 } })

describe('FormControl', () => {
  it('gives the controls in it the state of its field', () => {
    const field = probe(() => useFormControl())
    renderThemed(
      <FormControl error disabled required size="lg" fullWidth color="info" textColor="success">
        <field.Probe />
      </FormControl>
    )
    expect(field.last()).toMatchObject({
      error: true,
      disabled: true,
      required: true,
      size: 'lg',
      fullWidth: true,
      color: 'info',
      textColor: 'success',
    })
  })

  it('generates an id when none is given, and takes the one given', () => {
    const generated = probe(() => useFormControl())
    const given = probe(() => useFormControl())
    renderThemed(
      <>
        <FormControl>
          <generated.Probe />
        </FormControl>
        <FormControl id="email">
          <given.Probe />
        </FormControl>
      </>
    )
    expect(generated.last()?.id).toEqual(expect.any(String))
    expect(given.last()?.id).toBe('email')
  })

  it("resolves a field's own props, then the field, then the form, then the theme", () => {
    const own = probe(() => useFormControl({ size: 'sm', disabled: false }))
    const control = probe(() => useFormControl())
    const form = probe(() => useFormControl())
    const alone = probe(() => useFormControl())
    renderThemed(
      <>
        <Form size="md" disabled color="secondary">
          <FormControl size="lg">
            <own.Probe />
            <control.Probe />
          </FormControl>
          <form.Probe />
        </Form>
        <alone.Probe />
      </>,
      { ...darkTheme, defaults: { ...darkTheme.defaults, size: 'lg' } }
    )
    expect(own.last()).toMatchObject({ size: 'sm', disabled: false, color: 'secondary' })
    expect(control.last()).toMatchObject({ size: 'lg', disabled: true })
    expect(form.last()).toMatchObject({ size: 'md', disabled: true, error: false })
    expect(alone.last()).toMatchObject({ size: 'lg', disabled: false, id: undefined })
  })

  it("keeps its label's and helper's ids and texts only while each is rendered", () => {
    const field = probe(() => useFormControl())
    const context = probe(() => useContext(FormControlContext))
    const view = (isShown: boolean) => (
      <FormControl id="email">
        <field.Probe />
        <context.Probe />
        {isShown && <FormLabel>Email</FormLabel>}
        {isShown && <FormHelperText>We never share it.</FormHelperText>}
      </FormControl>
    )
    const { rerender } = render(view(false))
    expect(field.last()).toMatchObject({ labelId: undefined, 'aria-describedby': undefined })
    rerender(view(true))
    expect(field.last()).toMatchObject({
      labelId: 'email-label',
      'aria-describedby': 'email-helper',
    })
    expect(context.last()).toMatchObject({
      labelText: 'Email',
      helperText: 'We never share it.',
    })
    rerender(view(false))
    expect(field.last()).toMatchObject({ labelId: undefined, 'aria-describedby': undefined })
    expect(context.last()).toMatchObject({ labelText: undefined, helperText: undefined })
  })

  it('keeps no text of a label or a helper text that is not plain text', () => {
    const context = probe(() => useContext(FormControlContext))
    renderThemed(
      <FormControl id="email">
        <context.Probe />
        <FormLabel>
          <Typography as="span">Email</Typography>
        </FormLabel>
        <FormHelperText>{null}</FormHelperText>
      </FormControl>
    )
    expect(context.last()).toMatchObject({ labelText: undefined, helperText: undefined })
  })

  it('is a column that fills its row when `fullWidth`', () => {
    renderThemed(
      <>
        <FormControl data-testid="field">
          <FormLabel>Name</FormLabel>
        </FormControl>
        <FormControl data-testid="full" fullWidth>
          <FormLabel>Name</FormLabel>
        </FormControl>
      </>
    )
    expect(platform.painted('field')).toMatchObject({
      flexDirection: 'column',
      alignItems: 'flex-start',
    })
    expect(platform.painted('full')).toMatchObject({
      flexDirection: 'column',
      alignItems: 'stretch',
      width: '100%',
    })
  })

  it('takes `style` and the looks of `theme.components.FormControl`', () => {
    const theme = {
      ...darkTheme,
      components: { FormControl: { styleOverrides: { root: { marginTop: 4 } } } },
    }
    renderThemed(
      <FormControl data-testid="field" style={faint}>
        <FormLabel>Name</FormLabel>
      </FormControl>,
      theme
    )
    expect(platform.painted('field')).toMatchObject({ opacity: 0.4, marginTop: 4 })
  })
})
