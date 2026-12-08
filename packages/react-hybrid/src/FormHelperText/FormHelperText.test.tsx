import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.4 } })

describe('FormHelperText', () => {
  it("is a paragraph on the web and a text on a phone, with its field's helper id", () => {
    renderThemed(
      <FormControl id="email">
        <FormHelperText data-testid="helper">We never share it.</FormHelperText>
      </FormControl>
    )
    expect(platform.hostName('helper')).toBe(platform.select({ web: 'p', native: 'Text' }))
    expect(platform.hostProps('helper')).toMatchObject({ id: 'email-helper' })
    expect(platform.textOf('helper')).toBe('We never share it.')
  })

  it('tells of an error in the error color, announced, when it or its field is in error', () => {
    renderThemed(
      <>
        <FormHelperText data-testid="own" error color="primary">
          Own
        </FormHelperText>
        <FormControl error>
          <FormHelperText data-testid="field" role="note">
            Field
          </FormHelperText>
        </FormControl>
      </>
    )
    for (const testId of ['own', 'field']) {
      expect(platform.hostProps(testId)).toMatchObject({ role: 'alert' })
      expect(platform.painted(testId).color).toBe(darkTheme.text.error.toLowerCase())
    }
  })

  it('takes its own color, else the field text color, else the form one, else secondary', () => {
    renderThemed(
      <>
        <Form textColor="primary">
          <FormControl textColor="success">
            <FormHelperText data-testid="own" color="info" role="note">
              Own
            </FormHelperText>
            <FormHelperText data-testid="field">Field</FormHelperText>
          </FormControl>
          <FormHelperText data-testid="form">Form</FormHelperText>
        </Form>
        <FormHelperText data-testid="alone">Alone</FormHelperText>
      </>
    )
    expect(platform.hostProps('own')).toMatchObject({ role: 'note' })
    expect(platform.painted('own').color).toBe(darkTheme.text.info.toLowerCase())
    expect(platform.painted('field').color).toBe(darkTheme.text.success.toLowerCase())
    expect(platform.painted('form').color).toBe(darkTheme.text.primary.toLowerCase())
    expect(platform.painted('alone').color).toBe(darkTheme.text.secondary.toLowerCase())
  })

  it('is `caption`, with room above it', () => {
    renderThemed(<FormHelperText data-testid="helper">Hint</FormHelperText>)
    expect(platform.painted('helper')).toMatchObject({ fontSize: 12, marginTop: 4 })
  })

  it('takes `style` and the looks of `theme.components.FormHelperText`', () => {
    const theme = {
      ...darkTheme,
      components: { FormHelperText: { styleOverrides: { root: { marginBottom: 4 } } } },
    }
    renderThemed(
      <FormHelperText data-testid="helper" style={faint}>
        Hint
      </FormHelperText>,
      theme
    )
    expect(platform.painted('helper')).toMatchObject({ opacity: 0.4, marginBottom: 4 })
  })
})
