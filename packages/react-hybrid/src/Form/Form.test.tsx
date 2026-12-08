import { useContext } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { BasePressable, FormSubmitContext } from '../base'
import { styled } from '../style/styled'
import { probe } from '../../test/probe'
import { useFormControl } from '../FormControl'
import { Form, FormContext } from '.'

const { tight } = StyleSheet.create({ tight: { opacity: 0.6 } })
const Button = styled(BasePressable)()

/** A submit button as a component writes it: the form's submit on a phone, the element's own on the web. */
function Submit({ type = 'submit' }: { type?: 'submit' | 'button' }) {
  const form = useContext(FormSubmitContext)
  return (
    <Button
      data-testid={type}
      type={type}
      onClick={(event) => {
        if (type === 'submit') form?.submit(event)
      }}
    />
  )
}

describe('Form', () => {
  it('is a form on the web and a view with the role of one on a phone', () => {
    renderThemed(
      <Form data-testid="form" id="signup" noValidate>
        <Submit />
      </Form>
    )
    expect(platform.hostName('form')).toBe(platform.select({ web: 'form', native: 'View' }))
    expect(platform.hostProps('form')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'signup', novalidate: '' },
        native: { id: 'signup', role: 'form' },
      })
    )
  })

  it('calls `onSubmit` once for a submit button, and not for a plain button', () => {
    const onSubmit = vi.fn((event: { preventDefault?: () => void }) => event.preventDefault?.())
    renderThemed(
      <Form onSubmit={onSubmit}>
        <Submit />
        <Submit type="button" />
      </Form>
    )
    platform.press('button')
    expect(onSubmit).not.toHaveBeenCalled()
    platform.press('submit')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('gives every field its defaults, below the field and its own props', () => {
    const form = probe(() => useContext(FormContext))
    const field = probe(() => useFormControl({ size: 'lg' }))
    renderThemed(
      <Form size="sm" color="secondary" textColor="primary" disabled fullWidth>
        <form.Probe />
        <field.Probe />
      </Form>
    )
    expect(form.last()).toEqual({
      size: 'sm',
      color: 'secondary',
      textColor: 'primary',
      disabled: true,
      fullWidth: true,
    })
    expect(field.last()).toMatchObject({
      size: 'lg',
      color: 'secondary',
      textColor: 'primary',
      disabled: true,
      fullWidth: true,
    })
  })

  it('takes `style` and the looks of `theme.components.Form`', () => {
    const theme = {
      ...darkTheme,
      components: { Form: { styleOverrides: { root: { marginTop: 4 } } } },
    }
    renderThemed(
      <Form data-testid="form" style={tight}>
        <Submit />
      </Form>,
      theme
    )
    expect(platform.painted('form')).toMatchObject({ opacity: 0.6, marginTop: 4 })
  })
})
