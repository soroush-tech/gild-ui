import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { Form } from '../Form'
import { FormControl, useFormControl } from '../FormControl'
import { hostProps, painted } from '../../vitest.react-native'
import { FormHelperText } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

// A control that shows what its field says describes it.
function Described() {
  return <output data-testid="described">{useFormControl()['aria-describedby']}</output>
}
const describedBy = () => document.querySelector('[data-testid="described"]')?.textContent

describe('FormHelperText', () => {
  it('is a platform Text with room above it', () => {
    renderThemed(<FormHelperText data-testid="help">Help</FormHelperText>)
    expect(document.querySelector('[data-host="Text"]')?.textContent).toBe('Help')
    expect(painted('help')).toMatchObject({ marginTop: 4 })
  })

  it('is in the secondary color', () => {
    renderThemed(<FormHelperText data-testid="help">Help</FormHelperText>)
    expect(painted('help')).toMatchObject({ color: darkTheme.text.secondary })
  })

  it('takes the id of its field, which the control is described by while it is rendered', () => {
    const { rerender } = renderThemed(
      <FormControl id="email">
        <Described />
        <FormHelperText data-testid="help">Help</FormHelperText>
      </FormControl>
    )
    expect(hostProps('help').id).toBe('email-helper')
    expect(describedBy()).toBe('email-helper')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <FormControl id="email">
          <Described />
        </FormControl>
      </ThemeProvider>
    )
    expect(describedBy()).toBe('')
  })

  it('is announced as an error for an invalid field', () => {
    renderThemed(
      <Form textColor="primary">
        <FormControl error>
          <FormHelperText data-testid="help">Bad</FormHelperText>
        </FormControl>
      </Form>
    )
    expect(hostProps('help').role).toBe('alert')
  })

  it('is in the error color for an invalid field', () => {
    renderThemed(
      <FormControl error>
        <FormHelperText data-testid="help">Bad</FormHelperText>
      </FormControl>
    )
    expect(painted('help')).toMatchObject({ color: darkTheme.text.error })
  })
})
