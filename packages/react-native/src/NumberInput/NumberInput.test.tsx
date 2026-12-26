import { act, render } from '@testing-library/react'
import { useState } from 'react'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { call, finger, hostProps, hostsOf, painted, pressArea } from '#root/vitest.react-native'
import { NumberInput, useHoldRepeat } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

// The field is the host with `data-testid`; the frame and the buttons take theirs from `slotProps`.
const parts = {
  root: { 'data-testid': 'frame' },
  increment: { 'data-testid': 'up' },
  decrement: { 'data-testid': 'down' },
}
const text = () => hostProps('field').value
const type = (typed: string) =>
  act(() => call('field', 'onChange', { nativeEvent: { text: typed } }))
const press = (testID: string) => {
  act(() => call(testID, 'onPressIn'))
  act(() => call(testID, 'onPressOut'))
}

afterEach(() => vi.useRealTimers())

describe('NumberInput', () => {
  it('is a spinbutton on a numeric keyboard, with its number and range', () => {
    renderThemed(<NumberInput data-testid="field" defaultValue={5} min={0} max={10} />)
    expect(hostProps('field')).toMatchObject({
      role: 'spinbutton',
      inputMode: 'numeric',
      keyboardType: 'numeric',
      value: '5',
      'aria-valuenow': 5,
      'aria-valuemin': 0,
      'aria-valuemax': 10,
      editable: true,
    })
  })

  it('is empty with no number, on a decimal keyboard when the range takes a minus or a fraction', () => {
    renderThemed(<NumberInput data-testid="field" step={0.5} min={0} />)
    expect(hostProps('field')).toMatchObject({ value: '', inputMode: 'decimal' })
    expect(hostProps('field')['aria-valuenow']).toBeUndefined()
  })

  it('tells the number as it is typed, and settles it on blur and on submit, clamped', () => {
    const onChange = vi.fn()
    const onChangeCommitted = vi.fn()
    renderThemed(
      <NumberInput
        data-testid="field"
        max={10}
        onChange={onChange}
        onChangeCommitted={onChangeCommitted}
      />
    )
    type('12.')
    expect(text()).toBe('12.')
    expect(onChange).toHaveBeenLastCalledWith(12)
    act(() => call('field', 'onBlur'))
    expect(text()).toBe('10')
    expect(onChangeCommitted).toHaveBeenLastCalledWith(10)
    type('3')
    act(() => call('field', 'onSubmitEditing'))
    expect(onChangeCommitted).toHaveBeenLastCalledWith(3)
  })

  it('takes the focus color while the field has the focus', () => {
    renderThemed(<NumberInput data-testid="field" variant="outlined" slotProps={parts} />)
    expect(painted('frame').borderColor).toBe(darkTheme.palette.primary.light)
    act(() => call('field', 'onFocus'))
    expect(painted('frame').borderColor).toBe(darkTheme.palette.primary.main)
    act(() => call('field', 'onBlur'))
    expect(painted('frame').borderColor).toBe(darkTheme.palette.primary.light)
  })

  it('is stepped by the screen reader actions', () => {
    renderThemed(<NumberInput data-testid="field" defaultValue={1} />)
    expect(hostProps('field').accessibilityActions).toEqual([
      { name: 'increment' },
      { name: 'decrement' },
    ])
    const act_ = (actionName: string) =>
      act(() => call('field', 'onAccessibilityAction', { nativeEvent: { actionName } }))
    act_('increment')
    expect(text()).toBe('2')
    act_('decrement')
    act_('decrement')
    expect(text()).toBe('0')
  })

  describe('step buttons', () => {
    it('are stacked at the end, an increase over a decrease, named and drawn with chevrons', () => {
      renderThemed(
        <NumberInput
          data-testid="field"
          incrementLabel="up"
          decrementLabel="down"
          slotProps={{ ...parts, spinButtons: { 'data-testid': 'column' } }}
        />
      )
      expect(hostProps('up')).toMatchObject({ role: 'button', 'aria-label': 'up' })
      expect(hostProps('down')['aria-label']).toBe('down')
      expect(painted('column')).toMatchObject({ flexDirection: 'column', borderStartWidth: 1 })
      expect(painted('up')).toMatchObject({ flex: 1, minWidth: 24 })
      expect(
        document.querySelector('[data-testid="column"] [data-testid="up"] + [data-testid="down"]')
      ).not.toBeNull()
      // Each is pressed over a fingertip: across its width, and away from the other down its height,
      // which holds a glyph of 16 points at the least - the increase upwards, the decrease downwards.
      expect(pressArea('up', 24, 16)).toEqual({ width: 44, height: 44 })
      expect(pressArea('down', 24, 16)).toEqual({ width: 44, height: 44 })
      expect(hostProps('up').hitSlop).toMatchObject({ top: 28, bottom: 0 })
      expect(hostProps('down').hitSlop).toMatchObject({ top: 0, bottom: 28 })
    })

    it('are either side of the field, divided from it, or none', () => {
      const { unmount } = renderThemed(
        <NumberInput data-testid="field" spinButtons="sides" slotProps={parts} />
      )
      expect(painted('up')).toMatchObject({ flex: 0, borderStartWidth: 1 })
      expect(painted('down')).toMatchObject({ flex: 0, borderEndWidth: 1 })
      expect(painted('field').textAlign).toBe('center')
      // Either side, each is pressed over a fingertip round it.
      for (const id of ['up', 'down']) {
        expect(pressArea(id, 40, 16)).toEqual({ width: 44, height: 44 })
      }
      const order = hostsOf('Pressable').map((props) => props.testID)
      expect(order.slice(-2)).toEqual(['down', 'up'])
      unmount()
      renderThemed(<NumberInput data-testid="bare" spinButtons="none" />)
      expect(document.querySelector('[data-host="Pressable"]')).toBeNull()
    })

    it('step on a press, and repeat while held, after a pause', () => {
      vi.useFakeTimers()
      const onChangeCommitted = vi.fn()
      renderThemed(
        <NumberInput
          data-testid="field"
          defaultValue={0}
          onChangeCommitted={onChangeCommitted}
          slotProps={parts}
        />
      )
      press('up')
      expect(text()).toBe('1')
      // Each repeat renders before the next, as the platform's frames do.
      act(() => call('up', 'onPressIn'))
      for (const time of [400, 60, 60]) act(() => vi.advanceTimersByTime(time))
      act(() => call('up', 'onPressOut'))
      act(() => vi.advanceTimersByTime(1000))
      expect(text()).toBe('4')
      press('down')
      expect(text()).toBe('3')
      expect(onChangeCommitted).toHaveBeenCalledTimes(5)
    })

    it('are off at the ends of the range, faded, and stop a hold there', () => {
      vi.useFakeTimers()
      renderThemed(<NumberInput data-testid="field" defaultValue={8} max={10} slotProps={parts} />)
      act(() => call('up', 'onPressIn'))
      for (const time of [400, 60, 60, 60]) act(() => vi.advanceTimersByTime(time))
      expect(text()).toBe('10')
      expect(hostProps('up').disabled).toBe(true)
      expect(painted('up').opacity).toBe(0.4)
      expect(hostProps('down').disabled).toBe(false)
    })

    it('show their tint while pressed', () => {
      renderThemed(<NumberInput data-testid="field" slotProps={parts} />)
      act(() => finger.down('up'))
      expect(painted('up').backgroundColor).toBeDefined()
      act(() => finger.up('up'))
    })
  })

  it('takes no change when it is read-only or disabled, and is faded when disabled', () => {
    renderThemed(
      <>
        <NumberInput data-testid="field" defaultValue={1} readOnly slotProps={parts} />
        <NumberInput
          data-testid="off"
          disabled
          slotProps={{ root: { 'data-testid': 'offFrame' } }}
        />
      </>
    )
    expect(hostProps('field').editable).toBe(false)
    expect(hostProps('up').disabled).toBe(true)
    act(() => call('field', 'onAccessibilityAction', { nativeEvent: { actionName: 'increment' } }))
    expect(text()).toBe('1')
    expect(hostProps('off').editable).toBe(false)
    expect(painted('offFrame').opacity).toBe(0.5)
  })

  it('draws its frame by its variant, size and colors, in error and full width', () => {
    renderThemed(
      <>
        <NumberInput
          data-testid="field"
          variant="outlined"
          size="lg"
          textColor="secondary"
          error
          fullWidth
          slotProps={parts}
        />
        <NumberInput
          data-testid="line"
          variant="underline"
          slotProps={{ root: { 'data-testid': 'u' } }}
        />
        <NumberInput
          data-testid="bare"
          variant="text"
          slotProps={{ root: { 'data-testid': 't' } }}
        />
      </>
    )
    expect(painted('frame')).toMatchObject({
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: darkTheme.palette.error.main,
      width: '100%',
      backgroundColor: darkTheme.background.terminal,
    })
    expect(painted('field')).toMatchObject({ paddingTop: 12, color: darkTheme.text.secondary })
    expect(hostProps('field')['aria-invalid']).toBe(true)
    expect(painted('u').borderBottomWidth).toBe(1)
    expect(painted('t').backgroundColor).toBe('transparent')
  })

  it('draws the content before and after the number, a text in the field color', () => {
    renderThemed(
      <NumberInput
        data-testid="field"
        startContent={<NumberInput data-testid="inner" spinButtons="none" />}
        endContent="px"
        slotProps={{ content: { 'data-testid': 'content' } }}
      />
    )
    const contents = hostsOf('View').filter((props) => props.testID === 'content')
    expect(contents).toHaveLength(2)
    expect(painted(contents[0])).toMatchObject({ flexDirection: 'row', paddingStart: 16 })
    expect(painted(contents[1])).toMatchObject({ paddingEnd: 16 })
    const unit = hostsOf('Text').find((props) => props.children === 'px')
    expect(painted(unit!).color).toBe(darkTheme.palette.primary.main)
  })

  it('puts the style props and style on the frame, and aria and data attributes on the field', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    renderThemed(
      <NumberInput
        data-testid="field"
        id="n"
        placeholder="Count"
        aria-label="Count"
        className="web"
        name="web"
        shouldScrubOnWheel
        style={sheet.own}
        m={2}
        slotProps={parts}
      />
    )
    expect(hostProps('field')).toMatchObject({
      id: 'n',
      placeholder: 'Count',
      'aria-label': 'Count',
    })
    expect(painted('frame')).toMatchObject({ opacity: 0.7, margin: 16 })
  })

  it('is named by its label, described by its helper text, and takes the state of its field', () => {
    renderThemed(
      <FormControl id="count" required size="sm" disabled>
        <FormLabel>Count</FormLabel>
        <NumberInput data-testid="field" />
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    )
    expect(hostProps('field')).toMatchObject({
      id: 'count',
      'aria-labelledby': 'count-label',
      'aria-describedby': 'count-helper',
      'aria-required': true,
      editable: false,
    })
    expect(painted('field').fontSize).toBe(
      lengthInPoints(darkTheme.fontSizes[darkTheme.sizes.sm.fontSize])
    )
  })

  it("takes the theme's defaults, its own props winning", () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        NumberInput: {
          defaultProps: {
            variant: 'outlined',
            color: 'secondary',
            size: 'lg',
            spinButtons: 'sides',
            step: 5,
            smallStep: 2,
            largeStep: 50,
            shouldSnapOnStep: true,
            incrementLabel: 'up',
            decrementLabel: 'down',
          },
        },
      }
    )
    renderThemed(
      <NumberInput data-testid="field" defaultValue={1} slotProps={parts} />,
      themes.light
    )
    expect(hostProps('up')['aria-label']).toBe('up')
    expect(painted('frame').borderColor).toBe(darkTheme.palette.secondary.light)
    press('up')
    expect(text()).toBe('5')
  })

  it('follows a controlled value', () => {
    function Controlled() {
      const [value, setValue] = useState<number | null>(2)
      return <NumberInput data-testid="field" value={value} onChange={setValue} slotProps={parts} />
    }
    renderThemed(<Controlled />)
    press('up')
    expect(text()).toBe('3')
  })

  it('exports the hold of its buttons', () => {
    expect(useHoldRepeat).toBeTypeOf('function')
  })
})
