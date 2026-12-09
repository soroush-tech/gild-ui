import { useContext } from 'react'
import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Button } from '../Button'
import { call, hostProps, painted } from '../../vitest.react-native'
import { Form, FormContext, type FormContextValue } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

// A field that shows what the form gives it.
function Field() {
  return <output data-testid="field">{JSON.stringify(useContext(FormContext))}</output>
}
const given = (): FormContextValue =>
  JSON.parse(document.querySelector('[data-testid="field"]')?.textContent ?? '')

describe('Form', () => {
  it('groups its fields in a view named as a form', () => {
    renderThemed(
      <Form data-testid="form" id="signup">
        <Field />
      </Form>
    )
    expect(hostProps('form')).toMatchObject({ role: 'form', id: 'signup' })
  })

  it('gives its fields its defaults', () => {
    renderThemed(
      <Form size="lg" color="secondary" textColor="secondary" disabled fullWidth>
        <Field />
      </Form>
    )
    expect(given()).toEqual({
      size: 'lg',
      color: 'secondary',
      textColor: 'secondary',
      disabled: true,
      fullWidth: true,
    })
  })

  it('submits when a button in it is pressed, unless the button says otherwise', () => {
    const onSubmit = vi.fn()
    const onClick = vi.fn()
    renderThemed(
      <Form onSubmit={onSubmit} noValidate>
        <Button data-testid="submit" onClick={onClick}>
          Save
        </Button>
        <Button data-testid="typed" type="submit">
          Save
        </Button>
        <Button data-testid="plain" type="button">
          Cancel
        </Button>
        <Button data-testid="reset" type="reset">
          Reset
        </Button>
        <Button data-testid="link" href="https://example.com">
          Help
        </Button>
      </Form>
    )
    const press = { nativeEvent: {} }
    call('submit', 'onPress', press)
    expect(onClick).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenLastCalledWith(press)
    call('typed', 'onPress', press)
    expect(onSubmit).toHaveBeenCalledTimes(2)
    for (const id of ['plain', 'reset', 'link']) call(id, 'onPress', press)
    expect(onSubmit).toHaveBeenCalledTimes(2)
  })

  it('has nothing to submit without a submit listener, and a button outside a form submits nothing', () => {
    renderThemed(
      <>
        <Form>
          <Button data-testid="inside">Save</Button>
        </Form>
        <Button data-testid="outside">Save</Button>
      </>
    )
    expect(() => call('inside', 'onPress', {})).not.toThrow()
    expect(() => call('outside', 'onPress', {})).not.toThrow()
  })

  it('takes a style and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Form: { styleOverrides: { root: { padding: 4 } } } }
    )
    renderThemed(
      <Form data-testid="form" style={sheet.own} className="mine">
        {null}
      </Form>,
      themes.light
    )
    expect(painted('form')).toMatchObject({ opacity: 0.5, padding: 4 })
  })
})
