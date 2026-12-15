import type { ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { TextInput } from '.'

const { faint, tight } = StyleSheet.create({
  faint: { opacity: 0.4 },
  tight: { paddingTop: 0 },
})
const { palette } = darkTheme
const hex = (color: string) => color.toLowerCase()

/** The frame of a field whose test id is `field`: `slotProps.root` names it. */
const framed = { slotProps: { root: { 'data-testid': 'frame' } } } as const

describe('TextInput', () => {
  describe('the elements', () => {
    it('is a field in a frame: an input in a box on the web, a text input in a view on a phone', () => {
      renderThemed(<TextInput data-testid="field" {...framed} />)
      expect(platform.hostName('frame')).toBe(platform.select({ web: 'div', native: 'View' }))
      expect(platform.hostName('field')).toBe(
        platform.select({ web: 'input', native: 'TextInput' })
      )
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { type: 'text', size: '1' },
          native: { editable: true },
        })
      )
    })

    it('holds many lines with `multiline` or `rows` over one, and one line for another type', () => {
      renderThemed(
        <>
          <TextInput data-testid="multiline" multiline />
          <TextInput data-testid="rows" rows={3} />
          <TextInput data-testid="one" rows={1} />
          <TextInput data-testid="email" multiline type="email" />
          <TextInput data-testid="empty" multiline type="" />
        </>
      )
      for (const testId of ['multiline', 'rows', 'empty']) {
        expect(platform.hostName(testId)).toBe(
          platform.select({ web: 'textarea', native: 'TextInput' })
        )
        expect(platform.hostProps(testId)).toMatchObject(
          platform.select<Record<string, unknown>>({
            web: { cols: '1' },
            native: { multiline: true },
          })
        )
      }
      expect(platform.hostProps('rows')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { rows: '3' },
          native: { numberOfLines: 3 },
        })
      )
      expect(platform.painted('rows')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { resize: 'none', overflow: 'auto' },
          native: {},
        })
      )
      expect(platform.hostName('one')).toBe(platform.select({ web: 'input', native: 'TextInput' }))
      expect(platform.hostProps('one').multiline).toBeUndefined()
      expect(platform.hostProps('email')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { type: 'email' },
          native: { keyboardType: 'email-address' },
        })
      )
    })

    it('grows with its text with `resize`, from `rows` or `minRows` to `maxRows`', () => {
      renderThemed(
        <>
          <TextInput data-testid="rows" resize rows={2} maxRows={4} />
          <TextInput data-testid="min" resize rows={2} minRows={3} />
          <TextInput data-testid="none" resize />
        </>
      )
      // The web's field draws the height of its text; a phone's field of many lines grows by itself.
      for (const testId of ['rows', 'min', 'none'])
        expect(platform.hostName(testId)).toBe(
          platform.select({ web: 'textarea', native: 'TextInput' })
        )
      expect(platform.hostProps('none')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { style: expect.stringContaining('height') },
          native: { multiline: true },
        })
      )
    })

    it('is the element `inputComponent` names, else `components.Input`; `components.Root` is the frame', () => {
      const inputs: Record<string, unknown>[] = []
      const Input = (props: Record<string, unknown>) => {
        inputs.push(props)
        return null
      }
      const Unused = vi.fn(() => null)
      const roots: Record<string, unknown>[] = []
      const Root = (props: { children?: ReactNode }) => {
        roots.push(props)
        return <>{props.children}</>
      }
      renderThemed(
        <>
          <TextInput data-testid="own" inputComponent={Input} components={{ Input: Unused }} />
          <TextInput data-testid="theirs" inputSize={8} components={{ Input, Root }} />
          <TextInput data-testid="lines" multiline inputComponent={Unused} />
        </>
      )
      const inputOf = (testId: string) =>
        inputs.findLast((props) => (props['data-testid'] ?? props.testID) === testId)
      expect(Unused).not.toHaveBeenCalled()
      // A replacement sizes itself unless asked; a phone has no width in characters.
      expect(inputOf('own')?.size).toBeUndefined()
      expect(inputOf('theirs')?.size).toBe(platform.select({ web: 8, native: undefined }))
      expect(roots.length).toBeGreaterThan(0)
      expect(platform.hostName('lines')).toBe(
        platform.select({ web: 'textarea', native: 'TextInput' })
      )
    })

    it('takes the props of a field, `inputProps` below its own', () => {
      const onChange = vi.fn()
      renderThemed(
        <>
          <TextInput
            data-testid="field"
            id="email"
            name="email"
            required
            readOnly
            autoComplete="email"
            autoFocus
            value="me@example.com"
            onChange={onChange}
            placeholder="Own"
            type="email"
            inputProps={{ placeholder: 'Theirs', type: 'url', 'aria-label': 'Theirs' }}
            aria-label="Email"
          />
          <TextInput data-testid="theirs" inputProps={{ placeholder: 'Theirs', type: 'url' }} />
        </>
      )
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: {
            id: 'email',
            name: 'email',
            required: '',
            readonly: '',
            autocomplete: 'email',
            placeholder: 'Own',
            type: 'email',
            'aria-label': 'Email',
          },
          native: {
            id: 'email',
            editable: false,
            autoComplete: 'email',
            autoFocus: true,
            value: 'me@example.com',
            placeholder: 'Own',
            keyboardType: 'email-address',
            'aria-label': 'Email',
          },
        })
      )
      expect(platform.hostProps('theirs')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { placeholder: 'Theirs', type: 'url' },
          native: { placeholder: 'Theirs', keyboardType: 'url' },
        })
      )
    })

    it('gives `onChange` the value typed', () => {
      const onChange = vi.fn()
      renderThemed(<TextInput data-testid="field" onChange={onChange} />)
      platform.type('field', 'Ada')
      expect(onChange.mock.lastCall?.[0].target.value).toBe('Ada')
    })

    it('hides a password and gives a phone the keyboard of its type', () => {
      renderThemed(
        <>
          <TextInput data-testid="password" type="password" />
          <TextInput data-testid="number" type="number" value={3} />
        </>
      )
      expect(platform.hostProps('password')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { type: 'password' },
          native: { secureTextEntry: true },
        })
      )
      expect(platform.hostProps('number')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { type: 'number', value: '3' },
          native: { keyboardType: 'numeric', value: '3' },
        })
      )
    })

    it('puts its class names on the web elements: `className` and `classes`', () => {
      renderThemed(
        <>
          <TextInput
            data-testid="field"
            className="mine"
            classes={{ root: 'root', input: 'input' }}
            inputProps={{ className: 'theirs' }}
            {...framed}
          />
          <TextInput data-testid="plain" />
        </>
      )
      const classOf = (testId: string) => String(platform.hostProps(testId).class ?? '')
      expect(classOf('frame')).toMatch(platform.select({ web: /mine root/, native: /^$/ }))
      expect(classOf('field')).toMatch(platform.select({ web: /theirs input/, native: /^$/ }))
    })
  })

  describe('the looks', () => {
    it('draws its frame in the ground of the theme, its border light at rest', () => {
      renderThemed(<TextInput data-testid="field" variant="outlined" {...framed} />)
      const frame = platform.painted('frame')
      expect({
        color: frame.borderTopColor ?? frame.borderColor,
        width: frame.borderTopWidth ?? frame.borderWidth,
        style: frame.borderTopStyle ?? frame.borderStyle,
      }).toEqual({ color: hex(palette.primary.light), width: 1, style: 'solid' })
      expect(frame).toMatchObject({
        backgroundColor: hex(darkTheme.background.terminal),
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 192,
      })
      expect(platform.painted('frame').display).toBe(
        platform.select({ web: 'inline-flex', native: undefined })
      )
    })

    it.each([
      ['default', { borderTopWidth: 0, borderBottomWidth: 0 }],
      ['text', { borderTopWidth: 0, borderBottomWidth: 0 }],
      ['underline', { borderTopWidth: 0, borderBottomWidth: 1 }],
      ['outlined', { borderTopWidth: 1, borderBottomWidth: 1 }],
    ] as const)('draws the borders of the %s variant', (variant, borders) => {
      renderThemed(<TextInput data-testid="field" variant={variant} {...framed} />)
      const painted = platform.painted('frame')
      // A phone's style says the width of every side at once, then the bottom's.
      expect({
        borderTopWidth: painted.borderTopWidth ?? painted.borderWidth,
        borderBottomWidth: painted.borderBottomWidth ?? painted.borderWidth,
      }).toEqual(borders)
    })

    it('rounds its corners only for the default and outlined variants', () => {
      renderThemed(
        <>
          <TextInput
            variant="outlined"
            borderRadius="md"
            slotProps={{ root: { 'data-testid': 'round' } }}
          />
          <TextInput
            variant="underline"
            borderRadius="md"
            slotProps={{ root: { 'data-testid': 'square' } }}
          />
        </>
      )
      const radius = (testId: string) =>
        platform.painted(testId).borderTopLeftRadius ?? platform.painted(testId).borderRadius
      expect(radius('round')).toBe(8)
      expect(radius('square')).toBe(0)
    })

    it('draws the error color, and a faded frame that takes no press when disabled', () => {
      renderThemed(<TextInput data-testid="field" error disabled color="secondary" {...framed} />)
      const frame = platform.painted('frame')
      expect(frame.borderTopColor ?? frame.borderColor).toBe(hex(palette.error.main))
      expect(frame.opacity).toBe(0.5)
      expect(frame.pointerEvents).toBe(platform.select({ web: 'none', native: undefined }))
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { disabled: '' },
          native: { editable: false },
        })
      )
    })

    it('fills its row with `fullWidth`', () => {
      renderThemed(<TextInput data-testid="field" fullWidth {...framed} />)
      expect(platform.painted('frame')).toMatchObject({ width: '100%' })
      expect(platform.painted('frame').display).toBe(
        platform.select({ web: 'flex', native: undefined })
      )
    })

    it('takes the least width of the theme', () => {
      renderThemed(<TextInput data-testid="field" {...framed} />, {
        ...darkTheme,
        defaults: { ...darkTheme.defaults, inputMinWidth: '150px' },
      })
      expect(platform.painted('frame').minWidth).toBe(150)
    })

    it('pads the field and sizes its text by `size`', () => {
      renderThemed(<TextInput data-testid="field" size="lg" />)
      expect(platform.painted('field')).toMatchObject({
        paddingTop: 12,
        paddingBottom: 12,
        paddingLeft: 24,
        paddingRight: 24,
        fontSize: 14,
      })
    })

    it("draws the value in its color's main, a `textColor` winning, the placeholder at half of it", () => {
      renderThemed(
        <>
          <TextInput data-testid="accent" color="secondary" {...framed} />
          <TextInput data-testid="text" color="secondary" textColor="success" />
        </>
      )
      const valueColor = (testId: string) =>
        platform.select({
          web: platform.painted(testId === 'accent' ? 'frame' : testId).color,
          native: platform.painted(testId).color,
        })
      expect(valueColor('accent')).toBe(hex(palette.secondary.main))
      expect(platform.hostProps('text').placeholderTextColor).toBe(
        platform.select({ web: undefined, native: 'rgba(102, 187, 106, 0.5)' })
      )
    })

    it('takes the border of its color with the focus, and the error border stays', () => {
      const onFocus = vi.fn()
      const onBlur = vi.fn()
      renderThemed(
        <>
          <TextInput
            data-testid="field"
            color="info"
            inputProps={{ onFocus, onBlur }}
            {...framed}
          />
          <TextInput
            data-testid="error"
            error
            slotProps={{ root: { 'data-testid': 'errorFrame' } }}
          />
        </>
      )
      const border = (testId: string) =>
        platform.painted(testId).borderTopColor ?? platform.painted(testId).borderColor
      platform.focus('field')
      expect(onFocus).toHaveBeenCalledTimes(1)
      expect(border('frame')).toBe(hex(palette.info.main))
      platform.blur('field')
      expect(onBlur).toHaveBeenCalledTimes(1)
      expect(border('frame')).toBe(hex(palette.info.light))
      platform.focus('error')
      expect(border('errorFrame')).toBe(hex(palette.error.main))
      platform.blur('error')
    })

    it('takes `style`, its slots and the looks of `theme.components.TextInput`', () => {
      const theme = {
        ...darkTheme,
        components: {
          TextInput: { styleOverrides: { root: { marginTop: 4 }, input: { marginBottom: 2 } } },
        },
      }
      renderThemed(
        <TextInput
          data-testid="field"
          style={faint}
          slotProps={{ root: { 'data-testid': 'frame' }, input: { style: tight } }}
          mx={1}
        />,
        theme
      )
      expect(platform.painted('frame')).toMatchObject({
        opacity: 0.4,
        marginTop: 4,
        marginLeft: 8,
        marginRight: 8,
      })
      expect(platform.painted('field')).toMatchObject({ marginBottom: 2, paddingTop: 0 })
    })
  })

  describe('in a field', () => {
    it("takes the field's id, state and its form's defaults", () => {
      renderThemed(
        <Form size="sm" textColor="primary">
          <FormControl id="email" disabled error>
            <TextInput data-testid="field" {...framed} />
          </FormControl>
        </Form>
      )
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { id: 'email', disabled: '' },
          native: { id: 'email', editable: false },
        })
      )
      expect(platform.painted('field')).toMatchObject({ paddingTop: 4, fontSize: 12 })
    })

    it('is named by its label and described by its helper text: the web by ids, a phone by their texts', () => {
      renderThemed(
        <FormControl id="email">
          <FormLabel>Email</FormLabel>
          <TextInput data-testid="field" />
          <FormHelperText>We never share it.</FormHelperText>
        </FormControl>
      )
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { id: 'email', 'aria-describedby': 'email-helper' },
          native: {
            id: 'email',
            'aria-describedby': 'email-helper',
            accessibilityLabel: 'Email',
            accessibilityHint: 'We never share it.',
            accessibilityLabelledBy: 'email-label',
          },
        })
      )
      expect(platform.hostProps('field')).not.toHaveProperty('aria-labelledby')
    })

    it('lets its own `aria-describedby` win, then that of `inputProps`', () => {
      renderThemed(
        <FormControl id="email">
          <TextInput
            data-testid="own"
            aria-describedby="own"
            inputProps={{ 'aria-describedby': 'theirs' }}
          />
          <TextInput data-testid="theirs" inputProps={{ 'aria-describedby': 'theirs' }} />
          <FormHelperText>Hint</FormHelperText>
        </FormControl>
      )
      expect(platform.hostProps('own')['aria-describedby']).toBe('own')
      expect(platform.hostProps('theirs')['aria-describedby']).toBe('theirs')
    })
  })
})
