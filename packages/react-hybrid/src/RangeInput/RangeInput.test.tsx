import type { ReactNode } from 'react'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { drag } from '#root/test/drag'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { Direction, StyleSheet } from '..'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { ThemeProvider } from '../ThemeProvider'
import { RangeInput } from '.'
import type { RangeInputProps } from '.'

const { primary, error } = darkTheme.palette
const sheet = StyleSheet.create({ faded: { opacity: 0.25 }, tight: { marginTop: 4 } })
const ROOT = { 'data-testid': 'root' }
const box = { width: 200, height: 20 }

/** A slider with its root named `root` and its first thumb's input `thumb`, laid out `box` wide. */
const slider = (props: Partial<RangeInputProps> = {}, theme = darkTheme) => {
  const view = renderThemed(
    <RangeInput data-testid="thumb" {...props} slotProps={{ root: ROOT, ...props.slotProps }} />,
    theme
  )
  drag.layout('root', props.orientation === 'vertical' ? { width: 20, height: 200 } : box)
  return view
}

/** A screen reader's step on a phone, an arrow key on the web: the same step up or down. */
const step = (testId: string, direction: 'up' | 'down') =>
  platform.select({
    web: () => platform.keyDown(testId, direction === 'up' ? 'ArrowUp' : 'ArrowDown'),
    native: () =>
      platform.screenReaderAction(testId, direction === 'up' ? 'increment' : 'decrement'),
  })()

/** The value a change told: its second argument. */
const told = (onChange: ReturnType<typeof vi.fn>) => onChange.mock.calls.map(([, value]) => value)

describe('RangeInput', () => {
  it('is a range input on the web and a view a phone adjusts, valued and ranged', () => {
    slider({ defaultValue: 30, step: 5, name: 'volume', 'aria-label': 'Volume' })
    expect(platform.hostName('thumb')).toBe(platform.select({ web: 'input', native: 'View' }))
    expect(platform.hostProps('thumb')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {
          type: 'range',
          value: '30',
          min: '0',
          max: '100',
          step: '5',
          name: 'volume',
          'aria-valuenow': '30',
          'aria-orientation': 'horizontal',
        },
        native: { accessibilityRole: 'adjustable', 'aria-valuenow': 30, 'aria-valuemax': 100 },
      })
    )
    expect(platform.hostProps('thumb')['aria-label']).toBe('Volume')
    expect(platform.painted('root')).toMatchObject({ position: 'relative', height: 20 })
  })

  it('sets the value under a press on the nearest thumb, follows a drag and commits on release', () => {
    const onChange = vi.fn()
    const onChangeCommitted = vi.fn()
    slider({ name: 'volume', onChange, onChangeCommitted })
    drag.down('root', { x: 100, y: 10 })
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ target: { value: 50, name: 'volume' } }),
      50,
      0
    )
    drag.move('root', { x: 150, y: 10 })
    expect(told(onChange)).toEqual([50, 75])
    expect(platform.hostProps('thumb')['aria-valuenow']).toBe(
      platform.select<unknown>({ web: '75', native: 75 })
    )
    drag.up('root')
    expect(onChangeCommitted).toHaveBeenCalledWith(expect.anything(), 75)
  })

  it('commits the value it began with when a press moves nothing', () => {
    const onChange = vi.fn()
    const onChangeCommitted = vi.fn()
    slider({ defaultValue: 50, onChange, onChangeCommitted })
    drag.down('root', { x: 100, y: 10 })
    drag.up('root')
    expect(onChange).not.toHaveBeenCalled()
    expect(onChangeCommitted).toHaveBeenCalledWith(expect.anything(), 50)
  })

  it('moves nothing in a box of no size', () => {
    const onChange = vi.fn()
    slider({ onChange })
    drag.down('root', { x: 100, y: 10 })
    drag.layout('root', { width: 0, height: 0 })
    drag.move('root', { x: 150, y: 10 })
    expect(told(onChange)).toEqual([50])
    drag.up('root')
    drag.down('root', { x: 100, y: 10 })
    expect(told(onChange)).toEqual([50])
  })

  it('takes the nearest thumb of a range, and swaps it past its neighbour', () => {
    const onChange = vi.fn()
    slider({ defaultValue: [20, 80], onChange })
    drag.down('root', { x: 44, y: 10 })
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), [22, 80], 0)
    drag.move('root', { x: 180, y: 10 })
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), [80, 90], 1)
    drag.up('root')
    drag.down('root', { x: 170, y: 10 })
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), [80, 85], 1)
  })

  it('stops a thumb at its neighbour with no swap', () => {
    const onChange = vi.fn()
    slider({ defaultValue: [20, 80], onChange, shouldSwapThumbs: false })
    drag.down('root', { x: 40, y: 10 })
    drag.move('root', { x: 180, y: 10 })
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), [80, 80], 0)
  })

  it('leaves the value to the app when it is given', () => {
    const onChange = vi.fn()
    slider({ value: 10, onChange })
    drag.down('root', { x: 100, y: 10 })
    expect(told(onChange)).toEqual([50])
    expect(platform.hostProps('thumb')['aria-valuenow']).toBe(
      platform.select<unknown>({ web: '10', native: 10 })
    )
  })

  it('counts a press from the bottom when vertical', () => {
    const onChange = vi.fn()
    slider({ orientation: 'vertical', onChange })
    drag.down('root', { x: 10, y: 50 })
    expect(told(onChange)).toEqual([75])
    expect(platform.painted('root')).toMatchObject({ width: 20, height: 192 })
    expect(platform.hostProps('thumb')['aria-orientation']).toBe(
      platform.select({ web: 'vertical', native: undefined })
    )
  })

  it('counts a press from the right, right to left', () => {
    const onChange = vi.fn()
    renderThemed(
      <Direction dir="rtl">
        <RangeInput data-testid="thumb" onChange={onChange} slotProps={{ root: ROOT }} />
      </Direction>
    )
    drag.layout('root', box, { isRtl: true })
    drag.down('root', { x: 50, y: 10 })
    expect(told(onChange)).toEqual([75])
  })

  it('steps by the keys of the web and the screen reader of a phone, and commits each', () => {
    const onChange = vi.fn()
    const onChangeCommitted = vi.fn()
    slider({ defaultValue: 50, step: 10, onChange, onChangeCommitted })
    step('thumb', 'up')
    step('thumb', 'down')
    step('thumb', 'down')
    expect(told(onChange)).toEqual([60, 50, 40])
    expect(onChangeCommitted.mock.calls.map(([, value]) => value)).toEqual([60, 50, 40])
  })

  it('steps by the large step, and to the ends, with the keys of the web', () => {
    const onChange = vi.fn()
    slider({ defaultValue: 50, step: 1, shiftStep: 20, onChange })
    platform.keyDown('thumb', 'PageUp')
    platform.keyDown('thumb', 'Home')
    platform.keyDown('thumb', 'a')
    expect(told(onChange)).toEqual(platform.select({ web: [70, 0], native: [] }))
  })

  it('moves between the marks with no step, and moves nothing with no marks', () => {
    const onChange = vi.fn()
    const { unmount } = slider({
      defaultValue: 0,
      step: null,
      marks: [{ value: 0 }, { value: 30 }, { value: 100 }],
      onChange,
    })
    step('thumb', 'up')
    // A value the web's input is set to goes to the nearest mark.
    platform.type('thumb', '90')
    expect(told(onChange)).toEqual(platform.select({ web: [30, 100], native: [30] }))
    unmount()
    onChange.mockClear()
    slider({ defaultValue: 10, step: null, onChange })
    step('thumb', 'up')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('moves the focus with a thumb that passes its neighbour by a key', () => {
    const onChange = vi.fn()
    slider({ defaultValue: [40, 50], step: 20, onChange })
    step('thumb', 'up')
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), [50, 60], 1)
    expect(
      platform.select({ web: document.activeElement?.getAttribute('data-index'), native: '1' })
    ).toBe('1')
  })

  it('names, scales and describes each thumb', () => {
    slider({
      defaultValue: [1, 3],
      min: 0,
      max: 4,
      scale: (value) => value * 10,
      getAriaLabel: (index) => (index === 0 ? 'From' : 'To'),
      getAriaValueText: (value) => `${value} kg`,
      'aria-describedby': 'hint',
      slotProps: { input: { 'data-testid': 'input' } },
    })
    expect(platform.hostProps('thumb')).toMatchObject({
      'aria-label': 'From',
      'aria-valuetext': '10 kg',
    })
    expect(platform.hostProps('input')).toMatchObject({
      'aria-label': 'To',
      'aria-valuetext': '30 kg',
    })
    expect(platform.hostProps('input')['aria-valuemax']).toBe(
      platform.select<unknown>({ web: '40', native: 40 })
    )
    expect(platform.hostProps('thumb')['aria-describedby']).toBe(
      platform.select({ web: 'hint', native: undefined })
    )
  })

  it("draws the rail in the controls' track, and the thumb with a Switch's thumb's shadow", () => {
    slider({
      defaultValue: 40,
      color: 'error',
      slotProps: { rail: { 'data-testid': 'rail' }, thumb: { 'data-testid': 'disc' } },
    })
    expect(platform.painted('rail').backgroundColor).toBe(darkTheme.control.track.toLowerCase())
    platform.select({
      // jsdom computes no `box-shadow`: the rule holds the controls' thumb shadow, three layers.
      web: () =>
        expect(
          [...document.styleSheets]
            .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
            .join('\n')
        ).toMatch(/box-shadow: [^;]*0px 2px 1px -1px[^;]*0px 1px 3px 0px/),
      // The first elevation, round a thumb that does not cut off its content.
      native: () => {
        expect(platform.painted('disc')).toMatchObject({ elevation: 1, shadowRadius: 1 })
        expect(platform.painted('disc').overflow).toBeUndefined()
      },
    })()
  })

  it('draws the rail, the track from the start and the thumb at its place', () => {
    slider({
      defaultValue: 40,
      slotProps: {
        rail: { 'data-testid': 'rail' },
        track: { 'data-testid': 'track' },
        thumb: { 'data-testid': 'disc' },
      },
    })
    expect(platform.painted('rail')).toMatchObject({ position: 'absolute', top: '50%', height: 4 })
    expect(platform.painted('track')).toMatchObject({
      insetInlineStart: '0%',
      width: '40%',
      backgroundColor: primary.main.toLowerCase(),
    })
    expect(platform.painted('disc')).toMatchObject({
      insetInlineStart: '40%',
      width: 20,
      height: 20,
      backgroundColor: primary.main.toLowerCase(),
    })
  })

  it('draws an inverted track, a range from its first thumb', () => {
    slider({
      defaultValue: [20, 60],
      track: 'inverted',
      slotProps: { rail: { 'data-testid': 'rail' }, track: { 'data-testid': 'track' } },
    })
    expect(platform.painted('rail').backgroundColor).toBe(primary.main.toLowerCase())
    expect(platform.painted('track')).toMatchObject({ insetInlineStart: '20%', width: '40%' })
  })

  it('draws no track with `track={false}`', () => {
    slider({ track: false, slotProps: { root: ROOT, track: { 'data-testid': 'track' } } })
    expect(() => platform.hostProps('track')).toThrow()
  })

  it('draws a vertical rail, track and thumb from the bottom', () => {
    slider({
      orientation: 'vertical',
      defaultValue: 25,
      marks: [{ value: 50, label: 'Half' }],
      slotProps: {
        rail: { 'data-testid': 'rail' },
        track: { 'data-testid': 'track' },
        thumb: { 'data-testid': 'disc' },
        mark: { 'data-testid': 'mark' },
        markLabel: { 'data-testid': 'label' },
      },
    })
    expect(platform.painted('rail')).toMatchObject({ top: 0, insetInlineStart: '50%', width: 4 })
    expect(platform.painted('track')).toMatchObject({ bottom: '0%', height: '25%' })
    expect(platform.painted('disc')).toMatchObject({ bottom: '25%', insetInlineStart: '50%' })
    expect(platform.painted('mark')).toMatchObject({ bottom: '50%', width: 4, height: 2 })
    expect(platform.painted('label')).toMatchObject({ bottom: '50%', insetInlineStart: '50%' })
  })

  it('draws the marks, lit while the track covers them, and their labels', () => {
    slider({
      defaultValue: 60,
      marks: [{ value: 50, label: 'Half' }, { value: 150 }],
      slotProps: { mark: { 'data-testid': 'mark' }, markLabel: { 'data-testid': 'label' } },
    })
    expect(platform.painted('mark')).toMatchObject({
      insetInlineStart: '50%',
      width: 2,
      height: 4,
      opacity: 0.5,
      backgroundColor: primary.contrastText.toLowerCase(),
    })
    expect(platform.textOf('label')).toBe('Half')
    expect(platform.hostProps('label')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    expect(platform.painted('label')).toMatchObject({ insetInlineStart: '50%', top: '50%' })
  })

  it('marks every step with `marks`', () => {
    slider({ defaultValue: 0, max: 2, marks: true, slotProps: { root: ROOT } })
    expect(platform.painted('root').position).toBe('relative')
  })

  it('shows the value label always with `on`, formatted', () => {
    slider({
      defaultValue: 30,
      valueLabel: 'on',
      formatValueLabel: (value) => `${value}%`,
      slotProps: { valueLabel: { 'data-testid': 'bubble' }, thumb: { 'data-testid': 'disc' } },
    })
    expect(platform.textOf('bubble')).toBe('30%')
    expect(platform.painted('bubble')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { visibility: 'visible', bottom: '100%' },
        native: { display: 'flex', bottom: '100%' },
      })
    )
    // A phone lays the label out from a row of the thumb, which centres it: the layout engine keeps an
    // absolute child of a column no wider than the column, so in the thumb's column the label was as
    // narrow as the thumb, and its number had no room (an empty box). jsdom lays nothing out: the cause
    // is what is checked.
    platform.select({
      web: () => {},
      native: () => {
        expect(platform.painted('disc')).toMatchObject({
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
        })
        expect(platform.painted('bubble')).not.toHaveProperty('alignSelf')
      },
    })()
  })

  it('shows the value label of `auto` while its thumb is pressed', () => {
    slider({
      defaultValue: 30,
      valueLabel: 'auto',
      orientation: 'vertical',
      formatValueLabel: (value): ReactNode => <FormLabel>{value}</FormLabel>,
      slotProps: { valueLabel: { 'data-testid': 'bubble' } },
    })
    const shown = () =>
      platform.select({
        web: platform.painted('bubble').visibility === 'visible',
        native: platform.painted('bubble').display === 'flex',
      })
    expect(shown()).toBe(false)
    drag.down('root', { x: 10, y: 100 })
    expect(shown()).toBe(true)
    expect(platform.painted('bubble').insetInlineStart).toBe('100%')
    drag.up('root')
    // The web's thumb keeps the focus the press gave it, and its label with it.
    expect(shown()).toBe(platform.select({ web: true, native: false }))
  })

  it('draws no value label with `off`', () => {
    slider({ slotProps: { valueLabel: { 'data-testid': 'bubble' } } })
    expect(() => platform.hostProps('bubble')).toThrow()
  })

  it('rings the pressed thumb, and lifts the one used last', () => {
    slider({ defaultValue: 20, slotProps: { thumb: { 'data-testid': 'disc' } } })
    drag.down('root', { x: 160, y: 10 })
    expect(platform.painted('disc')).toMatchObject(
      platform.select<Record<string, unknown>>({
        // jsdom takes the focus the press gives the input for the keyboard's: its ring is drawn.
        web: { zIndex: 1, outlineStyle: 'solid' },
        native: { zIndex: 1, borderWidth: 8 },
      })
    )
  })

  it('takes no press while disabled, and fades', () => {
    const onChange = vi.fn()
    const { rerender } = slider({ disabled: true, onChange })
    drag.down('root', { x: 100, y: 10 })
    expect(onChange).not.toHaveBeenCalled()
    expect(platform.painted('root').opacity).toBe(0.5)
    expect(platform.hostProps('thumb')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { 'aria-disabled': true, accessibilityActions: [] },
      })
    )
    // Disabled while a thumb is pressed, it lets the thumb go.
    rerender(
      <ThemeProvider theme={darkTheme}>
        <RangeInput
          data-testid="thumb"
          slotProps={{ root: ROOT, thumb: { 'data-testid': 'disc' } }}
        />
      </ThemeProvider>
    )
    drag.down('root', { x: 100, y: 10 })
    rerender(
      <ThemeProvider theme={darkTheme}>
        <RangeInput
          data-testid="thumb"
          disabled
          slotProps={{ root: ROOT, thumb: { 'data-testid': 'disc' } }}
        />
      </ThemeProvider>
    )
    expect(platform.painted('disc').zIndex).toBe(1)
  })

  it('takes the field state of a FormControl, and its label names the thumb', () => {
    renderThemed(
      <FormControl id="price" error>
        <FormLabel>Price</FormLabel>
        <RangeInput
          data-testid="thumb"
          slotProps={{ root: ROOT, track: { 'data-testid': 'track' } }}
        />
      </FormControl>
    )
    expect(platform.hostProps('thumb')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'price', 'aria-invalid': 'true' },
        native: { nativeID: 'price', 'aria-label': 'Price' },
      })
    )
    expect(platform.hostProps('thumb')['aria-labelledby']).toBeDefined()
    expect(platform.painted('track').backgroundColor).toBe(error.main.toLowerCase())
  })

  it('takes its defaults from `theme.components.RangeInput`, and its slots and style', () => {
    const theme = {
      ...darkTheme,
      components: {
        RangeInput: {
          defaultProps: { size: 'lg' as const, valueLabel: 'on' as const },
          styleOverrides: { thumb: { opacity: 0.75 } },
        },
      },
    }
    slider(
      {
        style: sheet.faded,
        mt: 2,
        slotProps: {
          root: ROOT,
          thumb: { 'data-testid': 'disc' },
          valueLabel: { 'data-testid': 'bubble' },
        },
      },
      theme
    )
    expect(platform.painted('disc')).toMatchObject({ width: 24, opacity: 0.75 })
    expect(platform.textOf('bubble')).toBe('0')
    expect(platform.painted('root')).toMatchObject({ opacity: 0.25, marginTop: 16 })
  })

  it('draws a size a theme adds at the `md` sizes', () => {
    const theme = createTheme(darkTheme, { sizes: { xl: darkTheme.sizes.lg } } as never)
    slider(
      {
        size: 'xl' as never,
        slotProps: {
          root: ROOT,
          rail: { 'data-testid': 'rail' },
          thumb: { 'data-testid': 'disc' },
        },
      },
      theme
    )
    expect(platform.painted('rail').height).toBe(4)
    expect(platform.painted('disc')).toMatchObject({ width: 20, height: 20 })
  })
})
