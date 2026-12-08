import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormLabel } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.4 } })

describe('FormLabel', () => {
  it('is a label for its control on the web, and a text named by the field on a phone', () => {
    renderThemed(
      <FormControl id="email">
        <FormLabel data-testid="label">Email</FormLabel>
      </FormControl>
    )
    expect(platform.hostName('label')).toBe(platform.select({ web: 'label', native: 'Text' }))
    expect(platform.hostProps('label')).toMatchObject({ id: 'email-label' })
    expect(platform.hostProps('label').for).toBe(
      platform.select({ web: 'email', native: undefined })
    )
    expect(platform.hostProps('label')).not.toHaveProperty('htmlFor')
    expect(platform.textOf('label')).toBe('Email')
  })

  it('takes its own id and control over the field', () => {
    renderThemed(
      <FormControl id="email">
        <FormLabel data-testid="label" id="mine" htmlFor="other">
          Email
        </FormLabel>
      </FormControl>
    )
    expect(platform.hostProps('label')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'mine', for: 'other' },
        native: { id: 'mine' },
      })
    )
  })

  it('ends in ` *` when it or its field is required', () => {
    renderThemed(
      <>
        <FormLabel data-testid="own" required>
          Name
        </FormLabel>
        <FormControl required>
          <FormLabel data-testid="field">Email</FormLabel>
        </FormControl>
        <FormControl required>
          <FormLabel data-testid="optional" required={false}>
            Note
          </FormLabel>
        </FormControl>
      </>
    )
    expect(platform.textOf('own')).toBe('Name *')
    expect(platform.textOf('field')).toBe('Email *')
    expect(platform.textOf('optional')).toBe('Note')
  })

  it('takes its own color, else the field text color, else the form one', () => {
    renderThemed(
      <Form textColor="secondary">
        <FormControl textColor="success">
          <FormLabel data-testid="own" color="error">
            Own
          </FormLabel>
          <FormLabel data-testid="field">Field</FormLabel>
        </FormControl>
        <FormControl>
          <FormLabel data-testid="form">Form</FormLabel>
        </FormControl>
      </Form>
    )
    expect(platform.painted('own').color).toBe(darkTheme.text.error.toLowerCase())
    expect(platform.painted('field').color).toBe(darkTheme.text.success.toLowerCase())
    expect(platform.painted('form').color).toBe(darkTheme.text.secondary.toLowerCase())
  })

  it('is `body2` on its own line, with room under it', () => {
    renderThemed(<FormLabel data-testid="label">Name</FormLabel>)
    expect(platform.painted('label')).toMatchObject({ fontSize: 14, marginBottom: 4 })
    expect(platform.painted('label').display).toBe(
      platform.select({ web: 'block', native: undefined })
    )
  })

  it('takes `style` and the looks of `theme.components.FormLabel`', () => {
    const theme = {
      ...darkTheme,
      components: { FormLabel: { styleOverrides: { root: { marginTop: 4 } } } },
    }
    renderThemed(
      <FormLabel data-testid="label" style={faint}>
        Name
      </FormLabel>,
      theme
    )
    expect(platform.painted('label')).toMatchObject({ opacity: 0.4, marginTop: 4 })
  })
})
