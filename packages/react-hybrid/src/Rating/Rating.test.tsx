import { createElement } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { controls } from '#root/test/controls'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { View } from '../View'
import { Rating } from '.'

const { palette, text } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()
const FILLED = hex(palette.warning.main)
const EMPTY = hex(text.disabled)
const { padded } = StyleSheet.create({ padded: { paddingTop: 6 } })

/** The step inputs of the web, in order. */
const radios = () => [...document.querySelectorAll<HTMLInputElement>('input[type="radio"]')]

/** The row laid out at `left`, `width` pixels wide, for the web's hover. */
const layOut = (left: number, width: number) => {
  const row = screen.getByTestId('rating')
  row.getBoundingClientRect = () =>
    ({ left, right: left + width, width, top: 0, bottom: 20, height: 20 }) as DOMRect
}

/**
 * The pointer previews the step of `value` (of five at a precision of 1, 100 pixels wide): the mouse
 * over it on the web, a finger held on it on a phone (the step of the test id `step`, the last).
 */
const previewStep = (value: number) =>
  platform.select({
    web: () => {
      layOut(0, 100)
      fireEvent.mouseMove(screen.getByTestId('rating'), { clientX: value * 20 - 10 })
    },
    native: () => platform.pressIn('step'),
  })()

/** The pointer leaves: the mouse leaves the row on the web, the finger lifts on a phone. */
const endPreview = () =>
  platform.select({
    web: () => fireEvent.mouseLeave(screen.getByTestId('rating')),
    native: () => platform.pressOut('step'),
  })()

/** A press on the step of `value`: a click on its radio on the web, a press of the step `step` on a phone. */
const pressStep = (value: number) =>
  platform.select({
    web: () => fireEvent.click(radios()[value - 1], { clientX: 5, clientY: 5 }),
    native: () => platform.press('step'),
  })()

const steps = { input: { 'data-testid': 'step' } }

describe('Rating', () => {
  it('is a group of radios on the web, and one adjustable element on a phone', () => {
    renderThemed(<Rating data-testid="rating" defaultValue={2} slotProps={steps} />)
    expect(platform.hostProps('rating')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { role: 'radiogroup' },
        native: {
          accessibilityRole: 'adjustable',
          'aria-valuemin': 0,
          'aria-valuemax': 5,
          'aria-valuenow': 2,
          'aria-valuetext': '2',
        },
      })
    )
    expect(platform.select({ web: () => radios().length, native: () => 5 })()).toBe(5)
    expect(controls.drawnColors('rating')).toEqual([FILLED, FILLED, EMPTY, EMPTY, EMPTY])
  })

  it('chooses a step on a press, and clears it on a press of the chosen one', () => {
    const onChange = vi.fn()
    renderThemed(<Rating data-testid="rating" onChange={onChange} slotProps={steps} />)
    pressStep(5)
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 5)
    expect(controls.drawnColors('rating')).toEqual(Array(5).fill(FILLED))
    pressStep(5)
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), null)
    expect(controls.drawnColors('rating')).toEqual(Array(5).fill(EMPTY))
  })

  it('keeps a controlled value, and a key on the web is no press that clears', () => {
    const onChange = vi.fn()
    renderThemed(<Rating data-testid="rating" value={5} onChange={onChange} slotProps={steps} />)
    platform.select({
      web: () => fireEvent.click(radios()[4]),
      native: () => {},
    })()
    expect(onChange).not.toHaveBeenCalled()
    expect(controls.drawnColors('rating')).toEqual(Array(5).fill(FILLED))
  })

  it('previews the step under the pointer, and tells it with `onChangeActive`', () => {
    const onChangeActive = vi.fn()
    const onChange = vi.fn()
    renderThemed(
      <Rating
        data-testid="rating"
        onChangeActive={onChangeActive}
        onChange={onChange}
        slotProps={steps}
      />
    )
    previewStep(5)
    previewStep(5)
    expect(onChangeActive).toHaveBeenCalledTimes(1)
    expect(onChangeActive).toHaveBeenLastCalledWith(expect.anything(), 5)
    expect(controls.drawnColors('rating')).toEqual(Array(5).fill(FILLED))
    // The pointer's value wins over the radio's.
    platform.select({ web: () => fireEvent.click(radios()[0]), native: () => {} })()
    expect(onChange).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    endPreview()
    endPreview()
    expect(onChangeActive).toHaveBeenCalledTimes(2)
    expect(onChangeActive).toHaveBeenLastCalledWith(expect.anything(), -1)
  })

  it('chooses the step the pointer is on, when a press and the pointer disagree', () => {
    const onChange = vi.fn()
    renderThemed(<Rating data-testid="rating" onChange={onChange} slotProps={steps} />)
    previewStep(platform.select({ web: 2, native: 5 }))
    platform.select({
      web: () => fireEvent.click(radios()[0]),
      native: () => platform.press('step'),
    })()
    expect(onChange.mock.calls.at(-1)?.[1]).toBe(platform.select({ web: 2, native: 5 }))
  })

  it('previews nothing over a row with no width, and counts right to left from the right', () => {
    const onChangeActive = vi.fn()
    renderThemed(
      <View dir="rtl">
        <Rating data-testid="rating" onChangeActive={onChangeActive} />
      </View>
    )
    platform.select({
      web: () => {
        layOut(0, 0)
        fireEvent.mouseMove(screen.getByTestId('rating'), { clientX: 10 })
        expect(onChangeActive).not.toHaveBeenCalled()
        layOut(0, 100)
        fireEvent.mouseMove(screen.getByTestId('rating'), { clientX: 90 })
        expect(onChangeActive).toHaveBeenLastCalledWith(expect.anything(), 1)
      },
      native: () => {},
    })()
  })

  it('shows the focused step, and keeps the hovered one when the focus leaves', () => {
    renderThemed(<Rating data-testid="rating" defaultValue={1} slotProps={steps} />)
    const focus = () =>
      platform.select({
        web: () => fireEvent.focus(radios()[4]),
        native: () => platform.focus('step'),
      })()
    const blur = () =>
      platform.select({
        web: () => fireEvent.blur(radios()[4]),
        native: () => platform.blur('step'),
      })()
    focus()
    expect(controls.drawnColors('rating')).toEqual(Array(5).fill(FILLED))
    blur()
    expect(controls.drawnColors('rating')).toEqual([FILLED, EMPTY, EMPTY, EMPTY, EMPTY])
    previewStep(5)
    blur()
    expect(controls.drawnColors('rating')).toEqual(Array(5).fill(FILLED))
  })

  it('fills part of an item at a precision below 1, from its start edge', () => {
    renderThemed(
      <Rating
        data-testid="rating"
        value={2.5}
        precision={0.5}
        slotProps={{ decimal: { 'data-testid': 'fill' } }}
      />
    )
    expect(controls.drawnColors('rating')).toEqual([FILLED, FILLED, EMPTY, FILLED, EMPTY, EMPTY])
    expect(platform.painted('fill')).toMatchObject({ width: '50%', overflow: 'hidden' })
    expect(platform.select({ web: () => radios().length, native: () => 10 })()).toBe(10)
  })

  it('fills only the chosen item with `highlightSelectedOnly`', () => {
    renderThemed(<Rating data-testid="rating" value={3} highlightSelectedOnly />)
    expect(controls.drawnColors('rating')).toEqual([EMPTY, EMPTY, FILLED, EMPTY, EMPTY])
  })

  it('is one image named by its rating when read only', () => {
    const { rerender } = renderThemed(
      <Rating data-testid="rating" value={4} readOnly getLabelText={(value) => `${value} stars`} />
    )
    expect(platform.hostProps('rating')).toMatchObject({ role: 'img', 'aria-label': '4 stars' })
    rerender(<Rating data-testid="rating" value={4} readOnly aria-label="Score" />)
    expect(platform.hostProps('rating')['aria-label']).toBe('Score')
    rerender(<Rating data-testid="rating" readOnly />)
    expect(platform.hostProps('rating')['aria-label']).toBe('0')
    expect(platform.select({ web: () => radios().length, native: () => 0 })()).toBe(0)
  })

  it('steps by the precision on a phone, down to none only with `emptyLabelText`', () => {
    const onChange = vi.fn()
    const { rerender } = renderThemed(
      <Rating data-testid="rating" value={4.5} precision={0.5} onChange={onChange} />
    )
    platform.screenReaderAction('rating', 'increment')
    expect(onChange.mock.calls.at(-1)?.[1]).toBe(platform.select({ web: undefined, native: 5 }))
    rerender(<Rating data-testid="rating" value={5} onChange={onChange} />)
    platform.screenReaderAction('rating', 'increment')
    rerender(<Rating data-testid="rating" value={1} onChange={onChange} />)
    platform.screenReaderAction('rating', 'decrement')
    expect(onChange).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    rerender(<Rating data-testid="rating" value={1} onChange={onChange} emptyLabelText="None" />)
    platform.screenReaderAction('rating', 'decrement')
    expect(onChange).toHaveBeenCalledTimes(platform.select({ web: 0, native: 2 }))
    expect(onChange.mock.calls.at(-1)?.[1]).toBe(platform.select({ web: undefined, native: null }))
    rerender(<Rating data-testid="rating" value={null} onChange={onChange} emptyLabelText="None" />)
    expect(platform.hostProps('rating')['aria-valuetext']).toBe(
      platform.select({ web: undefined, native: 'None' })
    )
    platform.screenReaderAction('rating', 'decrement')
    expect(onChange).toHaveBeenCalledTimes(platform.select({ web: 0, native: 2 }))
  })

  it('has a "no rating" radio on the web with `emptyLabelText`', () => {
    const onChange = vi.fn()
    renderThemed(
      <Rating
        data-testid="rating"
        defaultValue={2}
        emptyLabelText="No rating"
        onChange={onChange}
      />
    )
    platform.select({
      web: () => {
        expect(radios()).toHaveLength(6)
        const empty = radios()[5]
        expect(empty.value).toBe('')
        fireEvent.click(empty)
        expect(onChange).toHaveBeenLastCalledWith(expect.anything(), null)
        expect(screen.getByText('No rating')).toBeTruthy()
      },
      native: () => {},
    })()
  })

  it('is faded and takes no press when disabled', () => {
    renderThemed(<Rating data-testid="rating" disabled slotProps={steps} emptyLabelText="None" />)
    expect(platform.painted('rating')).toMatchObject({ opacity: 0.5, pointerEvents: 'none' })
    expect(platform.hostProps('rating')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { 'aria-disabled': true, accessibilityActions: [] },
      })
    )
    expect(platform.select({ web: () => radios().length, native: () => 5 })()).toBe(5)
  })

  it('takes the size, the color, the error and the name of its FormControl', () => {
    renderThemed(
      <FormControl id="score" size="sm" color="success" error required>
        <FormLabel>Score</FormLabel>
        <Rating
          data-testid="rating"
          value={1}
          name="score"
          slotProps={{ item: { 'data-testid': 'item' } }}
          max={1}
        />
      </FormControl>
    )
    expect(controls.drawnColors('rating')).toEqual([hex(palette.success.main)])
    expect(platform.painted('item')).toMatchObject({ width: 16, height: 16 })
    expect(platform.hostProps('rating')).toMatchObject({
      id: 'score',
      'aria-labelledby': 'score-label',
      'aria-invalid': platform.select<unknown>({ web: 'true', native: true }),
    })
    platform.select({ web: () => expect(radios()[0].name).toBe('score'), native: () => {} })()
  })

  it('draws the empty items in the error color', () => {
    renderThemed(<Rating data-testid="rating" value={0} error max={2} />)
    expect(controls.drawnColors('rating')).toEqual([
      hex(palette.error.main),
      hex(palette.error.main),
    ])
  })

  it("takes the theme's defaults, and custom icons", () => {
    const theme = {
      ...darkTheme,
      components: { Rating: { defaultProps: { max: 3, color: 'info' as const } } },
    }
    renderThemed(
      <Rating
        data-testid="rating"
        value={1}
        icon={<View data-testid="on" />}
        emptyIcon={<View data-testid="off" />}
      />,
      theme
    )
    expect(
      platform.select({ web: () => screen.getAllByTestId('off').length, native: () => 2 })()
    ).toBe(2)
    expect(platform.textOf('rating')).toBe(platform.select({ web: '123', native: '' }))
  })

  it('takes `style` on its root, and the style props', () => {
    renderThemed(<Rating data-testid="rating" style={padded} mb={1} />)
    expect(platform.painted('rating')).toMatchObject({ paddingTop: 6, marginBottom: 8 })
  })

  it('takes the looks of `theme.components.Rating`: its inputs, their texts and the empty label too on the web, which a phone has not', () => {
    const theme = {
      ...darkTheme,
      components: {
        Rating: {
          styleOverrides: {
            root: { opacity: 0.5 },
            input: { cursor: 'wait' },
            text: { cursor: 'help' },
            emptyLabel: { cursor: 'move' },
          },
        },
      },
    }
    renderThemed(<Rating data-testid="rating" emptyLabelText="None" max={2} />, theme)
    expect(platform.painted('rating')).toMatchObject({ opacity: 0.5 })
    const web = () => {
      const empty = radios().find((radio) => radio.value === '')!
      const cursor = (element: Element) => getComputedStyle(element).cursor
      return [
        ...radios().map(cursor),
        cursor(empty.nextElementSibling!),
        cursor(empty.parentElement!),
      ]
    }
    expect(platform.select({ web, native: () => [] })()).toEqual(
      platform.select({ web: ['wait', 'wait', 'wait', 'help', 'move'], native: [] })
    )
  })

  it('renders on a server', () => {
    expect(platform.renderToString(createElement(Rating, { value: 2 }))).toMatch(/svg/i)
  })

  /** The motion drawn on the element of a test id: the property on the web, the whole of it on a phone. */
  const motionOf = (testId: string) =>
    platform.select({
      web: () => platform.painted(testId).transitionProperty,
      native: () => platform.painted(testId).transition,
    })()

  // An item grows under the pointer, or a finger on a phone, by a transform the web's transition and a
  // phone's motion driver both ease; named in an object style, an animated view from its first render.
  it('grows an item under the pointer over 200 ms, on a phone too', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderThemed(<Rating value={2} slotProps={{ item: { 'data-testid': 'item' } }} max={1} />)
    expect(motionOf('item')).toBe(
      platform.select({ web: 'transform', native: 'transform 200ms ease' })
    )
    expect(platform.painted('item').transform).toBe('scale(1)')
    expect(warn.mock.calls.flat().join('\n')).not.toContain(
      'no object style of the component names one'
    )
    warn.mockRestore()
  })
})
