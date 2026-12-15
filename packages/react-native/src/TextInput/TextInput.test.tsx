import { act, render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { call, hostProps, painted } from '../../vitest.react-native'
import { TextInput } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)
// The platform field is the root's child: the host with the `testID` of the input slot.
const field = { input: { 'data-testid': 'input' } }
// A `data-testid` of the component is the field's: the root takes its own from `slotProps.root`.
const frame = (id: string) => ({ root: { 'data-testid': id } })

describe('TextInput', () => {
  it('is a platform text input in a view, with the look of its variant as real values', () => {
    renderThemed(<TextInput variant="outlined" slotProps={{ ...field, ...frame('root') }} />)
    expect(document.querySelector('[data-host="View"] [data-host="TextInput"]')).not.toBeNull()
    expect(painted('root')).toMatchObject({
      flexDirection: 'row',
      minWidth: 192,
      backgroundColor: darkTheme.background.terminal,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: darkTheme.palette.primary.light,
    })
    expect(painted('input')).toMatchObject({
      flex: 1,
      paddingTop: 8,
      paddingLeft: 16,
      fontSize: 14,
      color: darkTheme.palette.primary.main,
    })
  })

  it('draws only the bottom border in the underline variant, and none in the others', () => {
    renderThemed(
      <>
        <TextInput slotProps={frame('underline')} variant="underline" />
        <TextInput slotProps={frame('default')} />
        <TextInput slotProps={frame('text')} variant="text" />
      </>
    )
    expect(painted('underline')).toMatchObject({ borderBottomWidth: 1 })
    expect(painted('underline')).not.toHaveProperty('borderWidth')
    expect(painted('default')).not.toHaveProperty('borderBottomWidth')
    expect(painted('text').backgroundColor).toBe('transparent')
  })

  it('rounds the corners of the default and outlined variants only', () => {
    renderThemed(
      <>
        <TextInput slotProps={frame('outlined')} variant="outlined" borderRadius="md" />
        <TextInput slotProps={frame('underline')} variant="underline" borderRadius="md" />
      </>
    )
    expect(painted('outlined').borderRadius).toBe(8)
    expect(painted('underline')).not.toHaveProperty('borderRadius')
  })

  it('gives the typed text to onChange, as `event.target.value`', () => {
    const onChange = vi.fn()
    renderThemed(<TextInput onChange={onChange} slotProps={field} />)
    act(() => call('input', 'onChange', { nativeEvent: { text: 'hi' } }))
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange.mock.calls[0][0].target.value).toBe('hi')
  })

  it('shows the value as text, and the placeholder in a faded color', () => {
    renderThemed(<TextInput value={42} placeholder="Age" slotProps={field} />)
    expect(hostProps('input')).toMatchObject({
      value: '42',
      placeholder: 'Age',
      placeholderTextColor: 'rgba(224, 224, 224, 0.5)',
    })
  })

  it('takes the color of the typed value from `textColor`', () => {
    renderThemed(<TextInput textColor="secondary" slotProps={field} />)
    expect(painted('input').color).toBe(darkTheme.text.secondary)
  })

  it('takes the focus color on focus, and gives it back on blur', () => {
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    renderThemed(
      <TextInput
        variant="outlined"
        inputProps={{ onFocus, onBlur }}
        slotProps={{ ...field, ...frame('root') }}
      />
    )
    act(() => call('input', 'onFocus', {}))
    expect(painted('root').borderColor).toBe(darkTheme.palette.primary.main)
    expect(onFocus).toHaveBeenCalledOnce()
    act(() => call('input', 'onBlur', {}))
    expect(painted('root').borderColor).toBe(darkTheme.palette.primary.light)
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it('takes the error color, in error', () => {
    renderThemed(<TextInput slotProps={frame('root')} variant="outlined" error />)
    expect(painted('root').borderColor).toBe(darkTheme.palette.error.main)
  })

  it('is not editable when disabled or read only, and faded when disabled', () => {
    renderThemed(
      <>
        <TextInput disabled slotProps={{ input: { 'data-testid': 'offInput' }, ...frame('off') }} />
        <TextInput readOnly slotProps={field} />
      </>
    )
    expect(hostProps('offInput').editable).toBe(false)
    expect(painted('off').opacity).toBe(0.5)
    expect(hostProps('input').editable).toBe(false)
  })

  it('is editable otherwise, and names its keyboard from the type', () => {
    renderThemed(
      <>
        <TextInput type="password" slotProps={{ input: { 'data-testid': 'password' } }} />
        <TextInput type="email" slotProps={{ input: { 'data-testid': 'email' } }} />
        <TextInput slotProps={field} />
      </>
    )
    expect(hostProps('password')).toMatchObject({ secureTextEntry: true, editable: true })
    expect(hostProps('email').keyboardType).toBe('email-address')
    expect(hostProps('input').secureTextEntry).toBeUndefined()
  })

  it('keeps the placeholder and type of inputProps when no own one is given', () => {
    renderThemed(
      <>
        <TextInput inputProps={{ placeholder: 'Password', type: 'password' }} slotProps={field} />
        <TextInput
          placeholder="Own"
          type="email"
          inputProps={{ placeholder: 'Input', type: 'password' }}
          slotProps={{ input: { 'data-testid': 'own' } }}
        />
      </>
    )
    expect(hostProps('input')).toMatchObject({ placeholder: 'Password', secureTextEntry: true })
    expect(hostProps('own')).toMatchObject({ placeholder: 'Own', keyboardType: 'email-address' })
    expect(hostProps('own').secureTextEntry).toBeUndefined()
  })

  it('is multiline from `multiline` and from more than one row', () => {
    renderThemed(
      <>
        <TextInput multiline slotProps={{ input: { 'data-testid': 'multiline' } }} />
        <TextInput rows={3} slotProps={{ input: { 'data-testid': 'rows' } }} />
        <TextInput rows={1} slotProps={field} />
      </>
    )
    expect(hostProps('multiline').multiline).toBe(true)
    expect(hostProps('rows')).toMatchObject({ multiline: true, numberOfLines: 3 })
    expect(hostProps('input').multiline).toBeUndefined()
  })

  it('fills its row with `fullWidth`', () => {
    renderThemed(<TextInput slotProps={frame('root')} fullWidth />)
    expect(painted('root').width).toBe('100%')
  })

  it('takes the field state of a form control, and its own props before it', () => {
    renderThemed(
      <FormControl disabled error size="lg">
        <TextInput variant="outlined" slotProps={{ ...field, ...frame('inherited') }} />
        <TextInput slotProps={frame('own')} disabled={false} error={false} variant="outlined" />
      </FormControl>
    )
    expect(painted('inherited')).toMatchObject({
      opacity: 0.5,
      borderColor: darkTheme.palette.error.main,
    })
    expect(painted('input').paddingTop).toBe(12)
    expect(painted('own')).not.toHaveProperty('opacity')
  })

  it('is named by the label and described by the helper text of its field while they are rendered', () => {
    renderThemed(
      <>
        <FormControl id="email">
          <FormLabel>Email</FormLabel>
          <TextInput data-testid="named" />
          <FormHelperText>Help</FormHelperText>
        </FormControl>
        <FormControl id="bare">
          <TextInput data-testid="bare" />
        </FormControl>
        <FormControl id="own">
          <FormLabel>Own</FormLabel>
          <TextInput data-testid="own" aria-labelledby="mine" aria-describedby="hint" />
          <FormHelperText>Help</FormHelperText>
        </FormControl>
      </>
    )
    expect(hostProps('named')).toMatchObject({
      'aria-labelledby': 'email-label',
      'aria-describedby': 'email-helper',
    })
    expect(hostProps('bare')['aria-labelledby']).toBeUndefined()
    expect(hostProps('bare')['aria-describedby']).toBeUndefined()
    expect(hostProps('own')).toMatchObject({
      'aria-labelledby': 'mine',
      'aria-describedby': 'hint',
    })
  })

  it('takes the style props of its root, `aria-*`, `id` and `style`, and accepts the web-only ones', () => {
    const { wide } = StyleSheet.create({ wide: { maxWidth: 300 } })
    renderThemed(
      <TextInput
        m={1}
        id="name"
        style={wide}
        className="x"
        classes={{ root: 'r' }}
        name="n"
        resize
        minRows={2}
        maxRows={4}
        inputSize={5}
        required
        autoComplete="name"
        autoFocus
        slotProps={{
          root: { 'aria-label': 'Name field', 'data-testid': 'root' },
          input: { 'data-testid': 'input', 'aria-label': 'Name' },
        }}
      />
    )
    expect(painted('root')).toMatchObject({ margin: 8, maxWidth: 300 })
    expect(hostProps('root')).toMatchObject({ 'aria-label': 'Name field' })
    expect(hostProps('root')).not.toHaveProperty('className')
    expect(hostProps('input')).toMatchObject({
      id: 'name',
      'aria-label': 'Name',
      autoComplete: 'name',
      autoFocus: true,
    })
  })

  it('puts `data-*` and `aria-*` on the field, the one the user types in, over its slot', () => {
    renderThemed(
      <TextInput
        data-testid="own"
        aria-label="Name"
        slotProps={{ input: { 'aria-label': 'Slot' }, ...frame('root') }}
      />
    )
    expect(document.querySelector('[data-host="TextInput"]')).toBe(
      document.querySelector('[data-testid="own"]')
    )
    expect(hostProps('own')).toMatchObject({ 'aria-label': 'Name' })
    expect(hostProps('root')).not.toHaveProperty('aria-label')
  })
})
