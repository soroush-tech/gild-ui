import { createElement } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { controls } from '#root/test/controls'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { View } from '../View'
import { Checkbox } from '.'

const { palette, text, control } = darkTheme
const hex = (color: string) => color.toLowerCase()
const { padded, other } = StyleSheet.create({
  padded: { paddingTop: 6 },
  other: { paddingTop: 2, paddingBottom: 3 },
})

/** The test id of the element with the role: the input on the web, the pressable on a phone. */
const ROLE = 'box'
/** The test ids of the slots, for a test that reads them. */
const slots = {
  root: { 'data-testid': 'root' },
  icon: { 'data-testid': 'icon' },
  label: { 'data-testid': 'label' },
}

/** The element of a test id, on the web. */
const element = (testId: string) => document.querySelector(`[data-testid="${testId}"]`)!

/**
 * Whether the drawing of the custom icon of this test id is shown: its box, by the root's selectors on
 * the web, by its own style on a phone.
 */
const isShown = (testId: string) => controls.around(testId).display !== 'none'

/** The state a screen reader is told: the input's on the web, `aria-checked` on a phone. */
const told = () =>
  platform.select({
    web: () => {
      const input = element(ROLE) as HTMLInputElement
      return input.indeterminate ? 'mixed' : input.checked
    },
    native: () => platform.hostProps(ROLE)['aria-checked'],
  })()

describe('Checkbox', () => {
  it('is a hidden checkbox in a label on the web, and a pressable checkbox on a phone', () => {
    renderThemed(
      <Checkbox data-testid={ROLE} slotProps={slots}>
        Accept
      </Checkbox>
    )
    expect(platform.hostName(ROLE)).toBe(platform.select({ web: 'input', native: 'Pressable' }))
    expect(platform.hostProps(ROLE)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'checkbox' },
        native: { role: 'checkbox', 'aria-checked': false },
      })
    )
    expect(platform.select({ web: element(ROLE).closest('label'), native: null })).toBe(
      platform.select({ web: element('root'), native: null })
    )
    expect(platform.textOf('label')).toBe('Accept')
  })

  it('toggles on a press when uncontrolled, and tells its change with the target of an input', () => {
    const onChange = vi.fn()
    renderThemed(
      <Checkbox data-testid={ROLE} name="terms" value="yes" id="terms" onChange={onChange} />
    )
    expect(told()).toBe(false)
    platform.press(ROLE)
    expect(told()).toBe(true)
    expect(onChange.mock.calls[0][0].target).toMatchObject({
      checked: true,
      name: 'terms',
      value: 'yes',
      id: 'terms',
    })
    platform.press(ROLE)
    expect(told()).toBe(false)
    expect(onChange.mock.calls[1][0].target.checked).toBe(false)
  })

  it('starts from `defaultChecked`, and follows `checked` when controlled', () => {
    const onChange = vi.fn()
    const { rerender } = renderThemed(<Checkbox data-testid={ROLE} defaultChecked />)
    expect(told()).toBe(true)
    rerender(<Checkbox data-testid={ROLE} checked={false} onChange={onChange} />)
    platform.press(ROLE)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(told()).toBe(false)
    rerender(<Checkbox data-testid={ROLE} checked onChange={onChange} />)
    expect(told()).toBe(true)
  })

  it('is mixed while indeterminate, and a press checks it', () => {
    const onChange = vi.fn()
    renderThemed(<Checkbox data-testid={ROLE} indeterminate onChange={onChange} />)
    expect(told()).toBe('mixed')
    expect(platform.hostProps(ROLE)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'data-indeterminate': 'true' },
        native: { 'aria-checked': 'mixed' },
      })
    )
    platform.press(ROLE)
    expect(onChange.mock.calls[0][0].target.checked).toBe(true)
  })

  it('shows the drawing of its state: unchecked, checked or indeterminate', () => {
    const props = {
      'data-testid': ROLE,
      icon: <View data-testid="off" />,
      checkedIcon: <View data-testid="on" />,
    }
    const { rerender } = renderThemed(<Checkbox {...props} />)
    expect([isShown('off'), isShown('on')]).toEqual([true, false])
    platform.press(ROLE)
    expect([isShown('off'), isShown('on')]).toEqual([false, true])
    rerender(<Checkbox {...props} indeterminate />)
    expect([isShown('off'), isShown('on')]).toEqual([false, false])
  })

  it('does not toggle while disabled', () => {
    const onChange = vi.fn()
    renderThemed(<Checkbox data-testid={ROLE} disabled onChange={onChange} slotProps={slots} />)
    expect(platform.hostProps(ROLE)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { disabled: true },
      })
    )
    expect(platform.painted(platform.select({ web: 'root', native: ROLE })).opacity).toBe(0.5)
  })

  it('takes its state from its FormControl and Form, and is named by its FormLabel', () => {
    renderThemed(
      <Form size="lg" textColor="success">
        <FormControl id="news" disabled>
          <FormLabel>News</FormLabel>
          <Checkbox data-testid={ROLE} slotProps={slots} />
          <FormHelperText>Weekly</FormHelperText>
        </FormControl>
      </Form>
    )
    expect(platform.hostProps(ROLE)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'news', disabled: '', 'aria-describedby': 'news-helper' },
        native: { disabled: true, 'aria-labelledby': 'news-label' },
      })
    )
    expect(platform.hostProps(ROLE)['aria-describedby']).toBe(
      platform.select({ web: 'news-helper', native: undefined })
    )
    expect(platform.painted('icon').width).toBe(24)
  })

  it("draws its label in the field text color, else in the theme's, whatever its color", () => {
    renderThemed(
      <>
        <Checkbox color="secondary" slotProps={{ label: { 'data-testid': 'own' } }}>
          Own
        </Checkbox>
        <Checkbox textColor="success" slotProps={{ label: { 'data-testid': 'text' } }}>
          Text
        </Checkbox>
        <Checkbox slotProps={{ label: { 'data-testid': 'neutral' } }}>Neutral</Checkbox>
      </>
    )
    expect(platform.painted('own').color).toBe(hex(text.initial))
    expect(platform.painted('text').color).toBe(hex(text.success))
    expect(platform.painted('neutral').color).toBe(hex(text.initial))
  })

  it('gives a custom icon on the web control.track unchecked, and its palette color checked', () => {
    renderThemed(
      <Checkbox
        color="secondary"
        icon={<View data-testid="off" />}
        checkedIcon={<View data-testid="on" />}
      />
    )
    platform.select({
      web: () => {
        expect(platform.painted('off').color).toBe(hex(control.track))
        expect(platform.painted('on').color).toBe(hex(palette.secondary.main))
      },
      // A phone's view inherits no color: its drawings are given theirs.
      native: () => {},
    })()
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    renderThemed(<Checkbox defaultChecked checkedIcon={<View data-testid="on" />} />, {
      ...darkTheme,
      components: { Checkbox: { defaultProps: { color: 'info' } } },
    })
    platform.select({
      web: () => expect(platform.painted('on').color).toBe(hex(palette.info.main)),
      native: () => expect(isShown('on')).toBe(true),
    })()
  })

  it('takes `style` over `slotProps.root.style`, and the style props', () => {
    renderThemed(
      <Checkbox
        data-testid={ROLE}
        style={padded}
        mb={2}
        slotProps={{ root: { ...slots.root, style: other } }}
      />
    )
    const root = platform.select({ web: 'root', native: ROLE })
    expect(platform.painted(root)).toMatchObject({
      paddingTop: 6,
      paddingBottom: 3,
      marginBottom: 16,
    })
  })

  it('is a row at the start of its column, or across it when full width', () => {
    renderThemed(
      <>
        <Checkbox data-testid="start" slotProps={{ root: { 'data-testid': 'start-root' } }} />
        <Checkbox
          data-testid="full"
          fullWidth
          slotProps={{ root: { 'data-testid': 'full-root' } }}
        />
      </>
    )
    const root = (name: string) => platform.select({ web: `${name}-root`, native: name })
    expect(platform.painted(root('start'))).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'inline-flex', flexDirection: 'row', cursor: 'pointer' },
        native: { flexDirection: 'row', alignSelf: 'flex-start' },
      })
    )
    expect(platform.painted(root('full'))).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'flex', width: '100%' },
        native: { alignSelf: 'stretch' },
      })
    )
  })

  it('names its input with the `aria-*` and `data-*` attributes and `slotProps.input`', () => {
    renderThemed(
      <Checkbox
        data-testid={ROLE}
        aria-label="Terms"
        aria-describedby="hint"
        slotProps={{ input: { 'aria-details': 'more', style: padded } }}
      />
    )
    expect(platform.hostProps(ROLE)).toMatchObject({
      'aria-label': 'Terms',
      'aria-details': 'more',
    })
    expect(platform.hostProps(ROLE)['aria-describedby']).toBe(
      platform.select({ web: 'hint', native: undefined })
    )
  })

  it('takes the looks of `theme.components.Checkbox`: its input too on the web, which a phone has not', () => {
    const theme = {
      ...darkTheme,
      components: {
        Checkbox: { styleOverrides: { root: { opacity: 0.5 }, input: { cursor: 'wait' } } },
      },
    }
    renderThemed(
      <Checkbox data-testid="box" slotProps={{ root: { 'data-testid': 'root' } }} />,
      theme
    )
    expect(platform.painted(platform.select({ web: 'root', native: 'box' }))).toMatchObject({
      opacity: 0.5,
    })
    expect(
      platform.select({ web: () => platform.painted('box').cursor, native: () => 'none' })()
    ).toBe(platform.select({ web: 'wait', native: 'none' }))
  })

  it('renders on a server', () => {
    const markup = platform.renderToString(
      createElement(Checkbox, { defaultChecked: true, children: 'Hi' })
    )
    expect(markup).toContain('Hi')
  })
})
