import { act, render } from '@testing-library/react'
import { useState } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { RangeInput } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { primary, secondary, error } = darkTheme.palette

/** The last `count` thumbs rendered, in order: the adjustable views. */
const lastThumbs = (count: number) =>
  hostsOf('View')
    .filter((props) => props.accessibilityRole === 'adjustable')
    .slice(-count)

// The root takes `data-testid` from `slotProps.root`; it lays out 200 wide and tall.
const parts = { root: { 'data-testid': 'root' } }
const layOut = (width = 200, height = 200, rtl = false) => {
  act(() => call('root', 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } }))
  const origin = hostsOf('View').findLast(
    (props) =>
      props.pointerEvents === 'none' && props['aria-hidden'] === true && painted(props).width === 0
  )!
  act(() =>
    call(origin, 'onLayout', {
      nativeEvent: { layout: { x: rtl ? width : 0, y: 0, width: 0, height: 0 } },
    })
  )
}
const touch = (name: string, x: number, y = 0) =>
  act(() => call('root', name, { nativeEvent: { locationX: x, locationY: y } }))
const action = (thumb: Record<string, unknown>, actionName: string) =>
  act(() => call(thumb, 'onAccessibilityAction', { nativeEvent: { actionName } }))

describe('RangeInput', () => {
  it('is an adjustable thumb on a rail, with its range and value for the screen reader', () => {
    renderThemed(
      <RangeInput data-testid="thumb" aria-label="Volume" defaultValue={30} slotProps={parts} />
    )
    expect(hostProps('thumb')).toMatchObject({
      accessible: true,
      accessibilityRole: 'adjustable',
      'aria-label': 'Volume',
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': 30,
      accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    })
    expect(painted('thumb')).toMatchObject({
      position: 'absolute',
      start: '30%',
      backgroundColor: primary.main,
      // A Switch's thumb's shadow, round a thumb that does not clip.
      shadowColor: darkTheme.shadow.color,
      elevation: 1,
    })
    expect(painted('thumb').overflow).toBeUndefined()
    expect(painted('thumb').width).toBe(painted('thumb').height)
    expect(painted('root')).toMatchObject({ position: 'relative', alignSelf: 'stretch' })
  })

  it('starts at the least, and has a thumb for each value of a range, sorted and clamped, each named', () => {
    renderThemed(
      <>
        <RangeInput data-testid="least" min={10} />
        <RangeInput defaultValue={[80, 120, 20]} getAriaLabel={(index) => `t${index}`} />
      </>
    )
    expect(hostProps('least')['aria-valuenow']).toBe(10)
    const range = lastThumbs(3)
    expect(range.map((props) => [props['aria-label'], props['aria-valuenow']])).toEqual([
      ['t0', 20],
      ['t1', 80],
      ['t2', 100],
    ])
  })

  it('is stepped by the screen reader actions, committing each, and reports a form library target', () => {
    const onChange = vi.fn()
    const onChangeCommitted = vi.fn()
    renderThemed(
      <RangeInput
        data-testid="thumb"
        defaultValue={10}
        name="volume"
        onChange={onChange}
        onChangeCommitted={onChangeCommitted}
      />
    )
    action(hostProps('thumb'), 'increment')
    expect(hostProps('thumb')['aria-valuenow']).toBe(11)
    expect(onChange.mock.calls[0][0].target).toEqual({ value: 11, name: 'volume' })
    expect(onChange.mock.calls[0].slice(1)).toEqual([11, 0])
    expect(onChangeCommitted).toHaveBeenLastCalledWith(expect.anything(), 11)
    action(hostProps('thumb'), 'decrement')
    action(hostProps('thumb'), 'decrement')
    expect(hostProps('thumb')['aria-valuenow']).toBe(9)
  })

  it('steps from mark to mark with no step, and moves nothing with no marks', () => {
    const onChange = vi.fn()
    renderThemed(
      <>
        <RangeInput
          data-testid="marked"
          step={null}
          marks={[{ value: 0 }, { value: 30 }, { value: 70 }]}
          defaultValue={30}
        />
        <RangeInput data-testid="bare" step={null} defaultValue={30} onChange={onChange} />
      </>
    )
    action(hostProps('marked'), 'increment')
    expect(hostProps('marked')['aria-valuenow']).toBe(70)
    action(hostProps('bare'), 'increment')
    expect(onChange).not.toHaveBeenCalled()
  })

  it("moves a range's thumb past its neighbour, or stops at it without swapping", () => {
    renderThemed(<RangeInput defaultValue={[40, 41]} />)
    action(lastThumbs(2)[0], 'increment')
    action(lastThumbs(2)[0], 'increment')
    expect(lastThumbs(2).map((props) => props['aria-valuenow'])).toEqual([41, 42])
  })

  it('stops a thumb at its neighbour when swapping is off', () => {
    renderThemed(<RangeInput defaultValue={[40, 41]} shouldSwapThumbs={false} />)
    action(lastThumbs(2)[0], 'increment')
    action(lastThumbs(2)[0], 'increment')
    expect(lastThumbs(2).map((props) => props['aria-valuenow'])).toEqual([41, 41])
  })

  describe('a finger', () => {
    it('takes the slider, sets the value under a press, follows a drag, and commits on release', () => {
      const onChange = vi.fn()
      const onChangeCommitted = vi.fn()
      renderThemed(
        <RangeInput
          data-testid="thumb"
          onChange={onChange}
          onChangeCommitted={onChangeCommitted}
          slotProps={parts}
        />
      )
      layOut()
      expect(call('root', 'onStartShouldSetResponder')).toBe(true)
      expect(call('root', 'onMoveShouldSetResponder')).toBe(true)
      expect(call('root', 'onResponderTerminationRequest')).toBe(false)
      touch('onResponderGrant', 50)
      expect(hostProps('thumb')['aria-valuenow']).toBe(25)
      expect(painted('thumb')).toMatchObject({ zIndex: 1, borderColor: expect.any(String) })
      touch('onResponderMove', 100)
      touch('onResponderMove', 100)
      expect(hostProps('thumb')['aria-valuenow']).toBe(50)
      act(() => call('root', 'onResponderRelease', {}))
      expect(onChange.mock.calls.map((args) => args[1])).toEqual([25, 50])
      expect(onChangeCommitted).toHaveBeenLastCalledWith({}, 50)
      expect(painted('thumb').borderColor).toBeUndefined()
    })

    it('commits the value a press began with when nothing moved it, and ends with the terminate', () => {
      const onChangeCommitted = vi.fn()
      renderThemed(
        <RangeInput defaultValue={25} onChangeCommitted={onChangeCommitted} slotProps={parts} />
      )
      layOut()
      touch('onResponderGrant', 50)
      act(() => call('root', 'onResponderTerminate', {}))
      expect(onChangeCommitted).toHaveBeenLastCalledWith({}, 25)
    })

    it('counts from the right right to left, and up from the bottom when vertical', () => {
      renderThemed(<RangeInput data-testid="thumb" slotProps={parts} />)
      layOut(200, 200, true)
      touch('onResponderGrant', 50)
      expect(hostProps('thumb')['aria-valuenow']).toBe(75)
    })

    it('counts up from the bottom when vertical, and stands up', () => {
      renderThemed(<RangeInput data-testid="thumb" orientation="vertical" slotProps={parts} />)
      layOut()
      touch('onResponderGrant', 0, 150)
      expect(hostProps('thumb')['aria-valuenow']).toBe(25)
      expect(painted('thumb')).toMatchObject({ bottom: '25%', start: '50%' })
      expect(painted('root').height).toBeDefined()
    })

    it('does nothing before it is laid out', () => {
      const onChange = vi.fn()
      renderThemed(<RangeInput onChange={onChange} slotProps={parts} />)
      touch('onResponderGrant', 50)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('takes the nearest thumb of a range and keeps it through a drag', () => {
      renderThemed(<RangeInput defaultValue={[20, 80]} slotProps={parts} />)
      layOut()
      touch('onResponderGrant', 130)
      touch('onResponderMove', 20)
      expect(lastThumbs(2).map((props) => props['aria-valuenow'])).toEqual([10, 20])
    })

    it('is not taken when disabled, and the thumbs take no action', () => {
      renderThemed(<RangeInput data-testid="thumb" disabled slotProps={parts} />)
      expect(call('root', 'onStartShouldSetResponder')).toBe(false)
      expect(hostProps('thumb')).toMatchObject({ accessibilityActions: [], 'aria-disabled': true })
      expect(painted('root').opacity).toBe(0.5)
    })
  })

  describe('marks', () => {
    it('are one at every step for true, lit while the track covers them', () => {
      renderThemed(
        <RangeInput
          marks
          step={25}
          defaultValue={50}
          slotProps={{ mark: { 'data-testid': 'mark' } }}
        />
      )
      const marks = hostsOf('View')
        .filter((props) => props.testID === 'mark')
        .slice(-5)
      expect(marks.map((props) => painted(props).start)).toEqual([
        '0%',
        '25%',
        '50%',
        '75%',
        '100%',
      ])
      expect(marks.map((props) => painted(props).opacity)).toEqual([0.5, 0.5, 0.5, 1, 1])
    })

    it('show their labels under them, only inside the range, and beside a vertical slider', () => {
      renderThemed(
        <>
          <RangeInput
            marks={[{ value: 0, label: 'Low' }, { value: 150, label: 'Out' }, { value: 50 }]}
            slotProps={{ markLabel: { 'data-testid': 'label' } }}
          />
          <RangeInput
            orientation="vertical"
            marks={[{ value: 50, label: 'Half' }]}
            slotProps={{ markLabel: { 'data-testid': 'side' } }}
          />
        </>
      )
      expect(hostProps('label').children).toBe('Low')
      expect(painted('label')).toMatchObject({ start: '0%', textAlign: 'center' })
      expect(painted('side')).toMatchObject({ bottom: '50%', start: '50%' })
    })
  })

  describe('the track', () => {
    it('runs from the start for a number, and between the thumbs for a range', () => {
      renderThemed(
        <>
          <RangeInput defaultValue={30} slotProps={{ track: { 'data-testid': 'one' } }} />
          <RangeInput defaultValue={[20, 70]} slotProps={{ track: { 'data-testid': 'two' } }} />
          <RangeInput
            orientation="vertical"
            defaultValue={40}
            slotProps={{ track: { 'data-testid': 'up' } }}
          />
        </>
      )
      expect(painted('one')).toMatchObject({
        start: '0%',
        width: '30%',
        backgroundColor: primary.main,
      })
      expect(painted('two')).toMatchObject({ start: '20%', width: '50%' })
      expect(painted('up')).toMatchObject({ bottom: '0%', height: '40%' })
    })

    it('is not drawn when false, and inverted fills the rest', () => {
      renderThemed(
        <>
          <RangeInput
            track={false}
            slotProps={{ rail: { 'data-testid': 'unfilled' }, track: { 'data-testid': 'none' } }}
          />
          <RangeInput
            track="inverted"
            slotProps={{ rail: { 'data-testid': 'rail' }, track: { 'data-testid': 'gap' } }}
          />
        </>
      )
      expect(hostsOf('View').some((props) => props.testID === 'none')).toBe(false)
      expect(painted('rail').backgroundColor).toBe(primary.main)
      expect(painted('unfilled').backgroundColor).toBe(darkTheme.control.track)
      expect(painted('gap').backgroundColor).toBe(darkTheme.control.track)
    })
  })

  describe('the value label', () => {
    it('is not drawn when off, and always shown when on, saying formatValueLabel', () => {
      renderThemed(
        <>
          <RangeInput defaultValue={3} slotProps={{ valueLabel: { 'data-testid': 'off' } }} />
          <RangeInput
            defaultValue={3}
            valueLabel="on"
            scale={(value) => value * 10}
            formatValueLabel={(value) => `${value}%`}
            slotProps={{ valueLabel: { 'data-testid': 'on' } }}
          />
          <RangeInput
            defaultValue={3}
            valueLabel="on"
            orientation="vertical"
            formatValueLabel={(value) => <span data-testid="node">{value}</span>}
            slotProps={{ valueLabel: { 'data-testid': 'side' } }}
          />
        </>
      )
      expect(hostsOf('View').some((props) => props.testID === 'off')).toBe(false)
      expect(painted('on')).toMatchObject({ bottom: '100%', backgroundColor: primary.main })
      const text = hostsOf('Text').findLast((props) => props.children === '30%')!
      expect(painted(text).color).toBe(primary.contrastText)
      expect(painted('side')).toMatchObject({ start: '100%' })
      expect(document.querySelector('[data-testid="node"]')?.textContent).toBe('3')
    })

    // jsdom lays nothing out, so what is checked is the cause of the empty box a phone drew: the layout
    // engine keeps an absolute child of a column no wider than the column, so the label, in the thumb's
    // column, was as narrow as the thumb and its number had no room. The thumb is a row that centres its
    // label, which is then as wide as its text: the value, in the contrast colour on the fill.
    it('says its value in a label as wide as its text, laid out from a row of the thumb', () => {
      renderThemed(
        <RangeInput
          defaultValue={30}
          valueLabel="on"
          slotProps={{
            thumb: { 'data-testid': 'thumb' },
            valueLabel: { 'data-testid': 'label' },
          }}
        />
      )
      expect(painted('thumb')).toMatchObject({
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
      })
      expect(painted('label')).toMatchObject({ position: 'absolute', bottom: '100%' })
      expect(painted('label')).not.toHaveProperty('alignSelf')
      expect(painted('label')).not.toHaveProperty('width')
      const text = hostsOf('Text').findLast((props) => props.children === 30)!
      expect(painted(text).color).toBe(primary.contrastText)
      expect(painted(text).color).not.toBe(painted('label').backgroundColor)
    })

    it('shows while its thumb is pressed, with auto', () => {
      renderThemed(
        <RangeInput
          valueLabel="auto"
          slotProps={{ ...parts, valueLabel: { 'data-testid': 'label' } }}
        />
      )
      layOut()
      expect(hostsOf('View').some((props) => props.testID === 'label')).toBe(false)
      touch('onResponderGrant', 50)
      expect(hostProps('label')).toBeDefined()
    })
  })

  it('announces the scaled value, and the text it is given', () => {
    renderThemed(
      <RangeInput
        data-testid="thumb"
        defaultValue={2}
        max={10}
        scale={(value) => value * 2}
        getAriaValueText={(value, index) => `${value} at ${index}`}
      />
    )
    expect(hostProps('thumb')).toMatchObject({
      'aria-valuenow': 4,
      'aria-valuemax': 20,
      'aria-valuetext': '4 at 0',
    })
  })

  it('puts aria-* on every thumb, data-* and id on the first, and style and style props on the root', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    renderThemed(
      <RangeInput
        defaultValue={[1, 2]}
        id="r"
        data-testid="first"
        aria-describedby="hint"
        aria-description="more"
        className="web"
        style={sheet.own}
        m={2}
        size="lg"
        error
        slotProps={parts}
      />
    )
    const [first, second] = lastThumbs(2)
    expect(first).toMatchObject({
      testID: 'first',
      id: 'r',
      'aria-description': 'more',
      'aria-invalid': true,
    })
    expect(second).toMatchObject({ 'aria-description': 'more', 'aria-describedby': 'hint' })
    expect(second.testID).toBeUndefined()
    expect(painted('root')).toMatchObject({ opacity: 0.7, margin: 16 })
    expect(painted(first).backgroundColor).toBe(error.main)
  })

  it('follows a controlled value', () => {
    function Controlled() {
      const [value, setValue] = useState<number | number[]>(5)
      return <RangeInput data-testid="thumb" value={value} onChange={(_, next) => setValue(next)} />
    }
    renderThemed(<Controlled />)
    action(hostProps('thumb'), 'increment')
    expect(hostProps('thumb')['aria-valuenow']).toBe(6)
  })

  it('is named by its label and described by its helper text in a FormControl', () => {
    renderThemed(
      <FormControl id="span" color="secondary">
        <FormLabel>Span</FormLabel>
        <RangeInput data-testid="thumb" />
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    )
    expect(hostProps('thumb')).toMatchObject({
      id: 'span',
      'aria-labelledby': 'span-label',
      'aria-describedby': 'span-helper',
    })
    expect(painted('thumb').backgroundColor).toBe(secondary.main)
  })

  it("takes the theme's defaults, its own props winning", () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        RangeInput: {
          defaultProps: {
            size: 'sm',
            color: 'secondary',
            orientation: 'vertical',
            track: 'inverted',
            step: 5,
            shiftStep: 50,
            valueLabel: 'on',
            shouldSwapThumbs: false,
          },
        },
      }
    )
    renderThemed(<RangeInput data-testid="thumb" defaultValue={10} />, themes.light)
    action(hostProps('thumb'), 'increment')
    expect(hostProps('thumb')['aria-valuenow']).toBe(15)
    expect(painted('thumb')).toMatchObject({ bottom: '15%', backgroundColor: secondary.main })
  })
})
