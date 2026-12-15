import { useContext } from 'react'
import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Form } from '../Form'
import { FormControl, FormControlContext } from '../FormControl'
import { hostProps, painted } from '../../vitest.react-native'
import { FormLabel } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

// A control that shows the label id its field gives it.
function Labelled() {
  return <output data-testid="labelled">{useContext(FormControlContext)?.registeredLabelId}</output>
}
const labelledBy = () => document.querySelector('[data-testid="labelled"]')?.textContent

describe('FormLabel', () => {
  it('is a platform Text in the body2 variant, alone', () => {
    renderThemed(<FormLabel data-testid="label">Email</FormLabel>)
    expect(document.querySelector('[data-host="Text"]')?.textContent).toBe('Email')
    expect(painted('label')).toMatchObject({ marginBottom: 4 })
    expect(painted('label')).not.toHaveProperty('display')
    expect(hostProps('label').id).toBeUndefined()
  })

  it('takes the label id of its field, marks a required field, and names the control while it is rendered', () => {
    const { rerender } = renderThemed(
      <FormControl id="email" required>
        <FormLabel data-testid="label">Email</FormLabel>
        <Labelled />
      </FormControl>
    )
    expect(hostProps('label').id).toBe('email-label')
    expect(document.querySelector('[data-testid="label"]')?.textContent).toBe('Email *')
    expect(labelledBy()).toBe('email-label')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <FormControl id="email" required>
          <Labelled />
        </FormControl>
      </ThemeProvider>
    )
    expect(labelledBy()).toBe('')
  })

  it('takes its own id and required over the field', () => {
    renderThemed(
      <Form textColor="primary">
        <FormControl id="email" required textColor="secondary">
          <FormLabel data-testid="label" id="own" required={false} color="error" htmlFor="other">
            Email
          </FormLabel>
        </FormControl>
        <FormLabel data-testid="form">Name</FormLabel>
      </Form>
    )
    expect(hostProps('label').id).toBe('own')
    expect(hostProps('label')).not.toHaveProperty('htmlFor')
    expect(document.querySelector('[data-testid="label"]')?.textContent).toBe('Email')
  })

  it('takes its own color over the field, and the text color of the form', () => {
    renderThemed(
      <Form textColor="primary">
        <FormControl textColor="secondary">
          <FormLabel data-testid="label" color="error">
            Email
          </FormLabel>
        </FormControl>
        <FormLabel data-testid="form">Name</FormLabel>
      </Form>
    )
    expect(painted('label')).toMatchObject({ color: darkTheme.text.error })
    expect(painted('form')).toMatchObject({ color: darkTheme.text.primary })
  })

  it('takes a style, Typography props and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { FormLabel: { styleOverrides: { root: { margin: 2 } } } }
    )
    renderThemed(
      <FormLabel data-testid="label" style={sheet.own}>
        Email
      </FormLabel>,
      themes.light
    )
    expect(painted('label')).toMatchObject({ opacity: 0.5, margin: 2 })
  })
})
