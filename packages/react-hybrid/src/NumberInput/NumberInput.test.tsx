import { act } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { alpha, StyleSheet } from '..'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { NumberInput, useHoldRepeat } from '.'
import type { NumberInputProps } from '.'

const { primary, secondary, error } = darkTheme.palette
const sheet = StyleSheet.create({ faded: { opacity: 0.25 } })

const SLOTS = {
  root: { 'data-testid': 'frame' },
  increment: { 'data-testid': 'up' },
  decrement: { 'data-testid': 'down' },
  spinButtons: { 'data-testid': 'column' },
} as const

/** A field named `field`, its frame `frame`, its buttons `up` and `down`, their column `column`. */
const field = (props: Partial<NumberInputProps> = {}) =>
  renderThemed(
    <NumberInput data-testid="field" {...props} slotProps={{ ...SLOTS, ...props.slotProps }} />
  )

/** The rules the web's engine wrote, as text: a focus look is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheetOf) => [...sheetOf.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** The value of the field's attribute or prop: a string on the web, as given on a phone. */
const valueOf = (name: string) => platform.hostProps('field')[name]

describe('NumberInput', () => {
  it('is a spinbutton with its number and range, in a text field', () => {
    field({ defaultValue: 5, min: 0, max: 10 })
    expect(platform.hostName('field')).toBe(platform.select({ web: 'input', native: 'TextInput' }))
    expect(platform.hostProps('field')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {
          role: 'spinbutton',
          type: 'text',
          inputmode: 'numeric',
          autocomplete: 'off',
          'aria-valuenow': '5',
          'aria-valuemin': '0',
          'aria-valuemax': '10',
          value: '5',
        },
        native: {
          role: 'spinbutton',
          inputMode: 'numeric',
          'aria-valuenow': 5,
          'aria-valuemax': 10,
          value: '5',
        },
      })
    )
  })

  it('offers a decimal keyboard when the range or the step needs one, and is empty with no number', () => {
    field({ step: 0.5 })
    expect(valueOf(platform.select({ web: 'inputmode', native: 'inputMode' }))).toBe('decimal')
    expect(valueOf('value')).toBe('')
    expect(valueOf('aria-valuenow')).toBeUndefined()
  })

  it('tells the number as it is typed, and settles it on blur', () => {
    const onChange = vi.fn()
    const onChangeCommitted = vi.fn()
    field({ onChange, onChangeCommitted, max: 10 })
    platform.type('field', '-')
    expect(onChange).not.toHaveBeenCalled()
    platform.focus('field')
    platform.type('field', '42')
    expect(onChange).toHaveBeenLastCalledWith(42)
    expect(valueOf('value')).toBe('42')
    platform.blur('field')
    expect(onChangeCommitted).toHaveBeenLastCalledWith(10)
    expect(valueOf('value')).toBe('10')
    platform.focus('field')
    platform.type('field', '')
    expect(onChange).toHaveBeenLastCalledWith(null)
    platform.blur('field')
    platform.focus('field')
    platform.blur('field')
    expect(onChangeCommitted).toHaveBeenCalledTimes(2)
  })

  it('settles on the return key, once', () => {
    const onChangeCommitted = vi.fn()
    field({ onChangeCommitted })
    platform.type('field', '7')
    platform.submitEditing('field')
    expect(onChangeCommitted.mock.calls).toEqual([[7]])
  })

  it('steps by the arrow keys, and goes to the ends of its range with Home and End', () => {
    const onChange = vi.fn()
    field({ defaultValue: 5, min: 0, max: 10, onChange })
    platform.keyDown('field', 'ArrowUp')
    platform.keyDown('field', 'ArrowDown')
    platform.keyDown('field', 'ArrowDown')
    platform.keyDown('field', 'End')
    platform.keyDown('field', 'x')
    expect(onChange.mock.calls.map(([value]) => value)).toEqual([6, 5, 4, 10])
  })

  it('steps by the screen reader of a phone, whose increment and decrement are the web arrows', () => {
    const onChange = vi.fn()
    field({ defaultValue: 5, onChange })
    platform.screenReaderAction('field', 'increment')
    platform.screenReaderAction('field', 'decrement')
    platform.screenReaderAction('field', 'decrement')
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(
      platform.select({ web: [], native: [6, 5, 4] })
    )
  })

  it('steps a focused field by the mouse wheel on the web, when asked to', () => {
    const onChange = vi.fn()
    field({ defaultValue: 5, shouldScrubOnWheel: true, onChange })
    platform.focus('field')
    platform.wheel('field', -100)
    expect(onChange.mock.calls).toEqual(platform.select({ web: [[6]], native: [] }))
  })

  it('takes no change when it is read-only', () => {
    const onChange = vi.fn()
    field({ defaultValue: 5, readOnly: true, shouldScrubOnWheel: true, onChange })
    platform.keyDown('field', 'ArrowUp')
    platform.screenReaderAction('field', 'increment')
    platform.focus('field')
    platform.wheel('field', -100)
    platform.press('up')
    expect(onChange).not.toHaveBeenCalled()
    expect(platform.hostProps('up')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { disabled: true },
      })
    )
  })

  it('follows a controlled number, and null is none', () => {
    const onChange = vi.fn()
    field({ value: 3, onChange })
    platform.keyDown('field', 'ArrowUp')
    expect(onChange).toHaveBeenLastCalledWith(4)
    expect(valueOf('value')).toBe('3')
  })

  it('writes the number in its locale and format', () => {
    field({ defaultValue: 0.25, format: { style: 'percent' }, locale: 'en-US' })
    expect(valueOf('value')).toBe('25%')
  })

  describe('the step buttons', () => {
    it('are stacked at the end by default, out of the tab order, a button each', () => {
      field({ incrementLabel: 'More', decrementLabel: 'Less' })
      expect(platform.hostName('up')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
      expect(platform.hostProps('up')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { 'aria-label': 'More', tabindex: '-1', type: 'button' },
          native: { 'aria-label': 'More', role: 'button' },
        })
      )
      expect(platform.hostProps('down')['aria-label']).toBe('Less')
      expect(platform.painted('column')).toMatchObject({ flexDirection: 'column' })
      expect(platform.painted('up')).toMatchObject({ flexGrow: 1, minWidth: 24 })
      // On a phone each is pressed over a fingertip: across its width, and away from the other down its
      // height, which holds a glyph of 16 points at the least - the increase upwards, the decrease down.
      for (const id of ['up', 'down']) {
        expect(platform.pressArea(id, 24, 16)).toEqual(
          platform.select({ web: { width: 24, height: 16 }, native: { width: 44, height: 44 } })
        )
      }
      platform.select({
        web: () => {},
        native: () => {
          expect(platform.hostProps('up').hitSlop).toMatchObject({ top: 28, bottom: 0 })
          expect(platform.hostProps('down').hitSlop).toMatchObject({ top: 0, bottom: 28 })
        },
      })()
    })

    it('step once on a press, and once on a press with none before it', () => {
      const onChange = vi.fn()
      field({ defaultValue: 5, onChange })
      platform.pressIn('up')
      platform.pressOut('up')
      platform.press('up')
      // A key's or a screen reader's press: no press in before it.
      platform.press('down')
      expect(onChange.mock.calls.map(([value]) => value)).toEqual([6, 5])
    })

    it('repeat while held, after a pause, and stop on release', () => {
      vi.useFakeTimers()
      try {
        const onChange = vi.fn()
        field({ defaultValue: 0, onChange })
        platform.pressIn('up')
        // A render between two repeats, as a frame has.
        for (const time of [400, 60, 60]) act(() => vi.advanceTimersByTime(time))
        platform.pressOut('up')
        act(() => vi.advanceTimersByTime(600))
        expect(onChange.mock.calls.map(([value]) => value)).toEqual([1, 2, 3])
      } finally {
        vi.useRealTimers()
      }
    })

    it('go off at the ends of the range, and stop repeating there', () => {
      vi.useFakeTimers()
      try {
        const onChange = vi.fn()
        field({ defaultValue: 8, max: 10, onChange })
        platform.pressIn('up')
        for (const time of [400, 60, 60, 60]) act(() => vi.advanceTimersByTime(time))
        expect(onChange.mock.calls.map(([value]) => value)).toEqual([9, 10])
        expect(platform.painted('up').opacity).toBe(0.4)
        expect(platform.painted('down').opacity ?? 1).toBe(1)
      } finally {
        vi.useRealTimers()
      }
    })

    it('tint under a press', () => {
      field({ defaultValue: 0 })
      const look = platform.select<() => unknown>({
        web: () => /:active\s*\{\s*background-color:/.test(webRules()),
        native: () => {
          platform.pressIn('down')
          return platform.painted('down').backgroundColor
        },
      })()
      expect(look).toEqual(
        platform.select<unknown>({ web: true, native: alpha(primary.main, 0.12) })
      )
    })

    it('are either side of the field, divided from it, with plus and minus glyphs', () => {
      field({ spinButtons: 'sides' })
      expect(platform.painted('up')).toMatchObject({ flexGrow: 0, minWidth: 40 })
      expect(platform.painted('field').textAlign).toBe('center')
      // Either side, on a phone each is pressed over a fingertip round it.
      for (const id of ['up', 'down']) {
        expect(platform.pressArea(id, 40, 16)).toEqual(
          platform.select({ web: { width: 40, height: 16 }, native: { width: 44, height: 44 } })
        )
      }
      expect(platform.painted('up')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { borderInlineStartWidth: 1, borderInlineStartStyle: 'solid' },
          native: { borderStartWidth: 1, borderStyle: 'solid' },
        })
      )
      expect(platform.painted('down')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { borderInlineEndWidth: 1 },
          native: { borderEndWidth: 1 },
        })
      )
    })

    it('are none when told so', () => {
      field({ spinButtons: 'none' })
      expect(() => platform.hostProps('up')).toThrow()
    })
  })

  describe('the frame', () => {
    it('draws its ground, the border of its variant, and its least width', () => {
      field({ variant: 'outlined' })
      expect(platform.painted('frame')).toMatchObject({
        flexDirection: 'row',
        borderWidth: 1,
        minWidth: 192,
        borderColor: primary.light.toLowerCase(),
      })
    })

    it('takes the border of its colour with the focus, and tells the divider on a phone', () => {
      field({ variant: 'outlined' })
      platform.focus('field')
      expect(
        platform.select<unknown>({
          web: /:focus-within\s*\{\s*border-color:/.test(webRules()),
          native: platform.painted('frame').borderColor,
        })
      ).toEqual(platform.select<unknown>({ web: true, native: primary.main.toLowerCase() }))
      // The web's divider inherits the frame's colour, which CSS changes with the focus.
      const divider = () =>
        platform.select({ web: null, native: platform.painted('column').borderColor })
      expect(divider()).toBe(platform.select({ web: null, native: primary.main.toLowerCase() }))
      platform.blur('field')
      expect(divider()).toBe(platform.select({ web: null, native: primary.light.toLowerCase() }))
    })

    it('draws the error colour, a full width, and a faded frame that takes no press when disabled', () => {
      field({ error: true, fullWidth: true, disabled: true, variant: 'underline' })
      expect(platform.painted('frame')).toMatchObject({
        width: platform.select<unknown>({ web: '100%', native: '100%' }),
        opacity: 0.5,
        pointerEvents: 'none',
        borderColor: error.main.toLowerCase(),
        borderBottomWidth: 1,
      })
    })

    it('draws the number in its colour, a text colour winning, the placeholder at half of it', () => {
      const { unmount } = field({ color: 'secondary', placeholder: 'Count' })
      expect(platform.painted('field').color).toBe(secondary.main.toLowerCase())
      expect(valueOf('placeholderTextColor')).toBe(
        platform.select({ web: undefined, native: alpha(secondary.main, 0.5) })
      )
      unmount()
      field({ textColor: 'secondary' })
      expect(platform.painted('field').color).toBe(darkTheme.text.secondary.toLowerCase())
    })
  })

  it('draws content before and after the number, a text in the field colour', () => {
    const { unmount } = field({
      startContent: '$',
      slotProps: { content: { 'data-testid': 'content' } },
    })
    expect(platform.textOf('content')).toBe('$')
    expect(platform.painted('content')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
    })
    unmount()
    field({ endContent: <NumberInput data-testid="other" /> })
    expect(platform.hostProps('other')).toBeDefined()
  })

  it('submits the number through a hidden input on the web, none when disabled or with no name', () => {
    const hidden = (container: HTMLElement) =>
      platform.select({
        web: () => container.querySelector('input[type="hidden"]')?.getAttribute('value'),
        native: () => undefined,
      })()
    const named = field({ name: 'count', defaultValue: 3 })
    expect(hidden(named.container)).toBe(platform.select({ web: '3', native: undefined }))
    named.unmount()
    const empty = field({ name: 'count' })
    expect(hidden(empty.container)).toBe(platform.select({ web: '', native: undefined }))
    empty.unmount()
    const off = field({ name: 'count', defaultValue: 3, disabled: true })
    expect(hidden(off.container)).toBeUndefined()
  })

  it('takes the field state of a FormControl, and is named by its label', () => {
    renderThemed(
      <FormControl id="count" required size="lg">
        <FormLabel>Count</FormLabel>
        <NumberInput data-testid="field" slotProps={SLOTS} />
      </FormControl>
    )
    expect(platform.hostProps('field')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'count', required: '' },
        native: { id: 'count', accessibilityLabel: 'Count' },
      })
    )
    expect(platform.painted('frame').display).toBe(
      platform.select({ web: 'flex', native: undefined })
    )
    expect(platform.painted('field').fontSize).toBe(14)
  })

  it('takes the defaults of `theme.components.NumberInput`, its slots, `style` and style props', () => {
    const theme = {
      ...darkTheme,
      components: {
        NumberInput: {
          defaultProps: { spinButtons: 'sides' as const, size: 'sm' as const },
          styleOverrides: { input: { letterSpacing: 1 } },
        },
      },
    }
    renderThemed(
      <NumberInput
        data-testid="field"
        aria-describedby="hint"
        style={sheet.faded}
        mt={2}
        slotProps={SLOTS}
      />,
      theme
    )
    expect(platform.painted('up').minWidth).toBe(40)
    expect(platform.painted('field')).toMatchObject({ fontSize: 12, letterSpacing: 1 })
    expect(platform.painted('frame')).toMatchObject({ opacity: 0.25, marginTop: 16 })
    expect(valueOf('aria-describedby')).toBe('hint')
  })

  it('exports `useHoldRepeat`', () => {
    expect(typeof useHoldRepeat).toBe('function')
  })
})
