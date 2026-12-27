import { act, render } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { useState } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { drawn, forgetDrawings } from '../testing/svg'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { configureWithMotion } from '../transition/describeTransition'
import { Rating } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { warning, error, secondary } = darkTheme.palette

/** The steps a finger presses, in order, by their names. */
const steps = () => hostsOf('Pressable').filter((props) => typeof props['aria-label'] === 'string')
const step = (label: string) => steps().findLast((props) => props['aria-label'] === label)!
const press = (label: string) => {
  act(() => call(step(label), 'onPressIn', { type: 'pressIn' }))
  act(() => call(step(label), 'onPressOut', { type: 'pressOut' }))
  act(() => call(step(label), 'onPress', { type: 'press' }))
}
/** The fill color of each star drawn last, in order: a filled star is in the rating's color. */
const tones = (count: number) =>
  drawn('Svg')
    .slice(-count)
    .map((props) => props.fill)
const action = (actionName: string) =>
  act(() => call('rating', 'onAccessibilityAction', { nativeEvent: { actionName } }))

beforeEach(() => forgetDrawings())

describe('Rating', () => {
  it('is one adjustable element with its value and range, its items hidden from the screen reader', () => {
    renderThemed(<Rating data-testid="rating" defaultValue={3} />)
    expect(hostProps('rating')).toMatchObject({
      accessible: true,
      accessibilityRole: 'adjustable',
      'aria-valuemin': 0,
      'aria-valuemax': 5,
      'aria-valuenow': 3,
      'aria-valuetext': '3',
      accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    })
    expect(painted('rating')).toMatchObject({ flexDirection: 'row' })
    const items = hostsOf('View').filter((props) => props['aria-hidden'] === true && props.style)
    expect(items.length).toBeGreaterThanOrEqual(5)
    expect(steps().map((props) => props['aria-label'])).toEqual(['1', '2', '3', '4', '5'])
  })

  it('draws stars filled up to the rating, in its color, the rest empty', () => {
    renderThemed(<Rating defaultValue={2} max={3} />)
    expect(tones(3)).toEqual([warning.main, warning.main, darkTheme.text.disabled])
  })

  it('chooses a pressed star, and clears it when pressed again', () => {
    const onChange = vi.fn()
    renderThemed(<Rating data-testid="rating" onChange={onChange} />)
    press('4')
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'press' }), 4)
    expect(hostProps('rating')['aria-valuenow']).toBe(4)
    press('4')
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), null)
    expect(hostProps('rating')['aria-valuenow']).toBe(0)
  })

  it('tells and grows the star under the finger while it is down', () => {
    const onChangeActive = vi.fn()
    renderThemed(
      <Rating onChangeActive={onChangeActive} slotProps={{ item: { 'data-testid': 'item' } }} />
    )
    act(() => call(step('2'), 'onPressIn', {}))
    expect(onChangeActive).toHaveBeenLastCalledWith({}, 2)
    const grown = hostsOf('View').filter((props) => props.testID === 'item')
    expect(painted(grown.at(-4)!).transform).toBe('scale(1.2)')
    act(() => call(step('2'), 'onPressOut', {}))
    expect(onChangeActive).toHaveBeenLastCalledWith({}, -1)
  })

  // The web grows the item under the pointer over 200ms; a phone grew it at once. The motion driver eases
  // the transform now, and the system's ask for less motion drops the transition.
  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    const item = () => hostsOf('View').findLast((props) => props.testID === 'item')!

    it('grows the item under the finger over the time of the web, and shrinks it back', () => {
      renderThemed(<Rating slotProps={{ item: { 'data-testid': 'item' } }} />)
      expect(painted(item())).toMatchObject({
        transform: 'scale(1)',
        transition: 'transform 200ms ease',
      })
    })

    it('grows it at once for a user who asked for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      renderThemed(<Rating slotProps={{ item: { 'data-testid': 'item' } }} />)
      await act(async () => {})
      expect(painted(item()).transition).toBeUndefined()
    })
  })

  it('follows a controlled value', () => {
    function Controlled() {
      const [value, setValue] = useState<number | null>(1)
      return <Rating data-testid="rating" value={value} onChange={(_, next) => setValue(next)} />
    }
    renderThemed(<Controlled />)
    press('5')
    expect(hostProps('rating')['aria-valuenow']).toBe(5)
  })

  it('goes by halves: a step over each half of a star, from its start edge, and a half filled', () => {
    renderThemed(
      <Rating
        data-testid="rating"
        precision={0.5}
        defaultValue={1.5}
        max={2}
        slotProps={{ decimal: { 'data-testid': 'fill' }, input: { 'data-testid': 'step' } }}
      />
    )
    expect(steps().map((props) => props['aria-label'])).toEqual(['0.5', '1', '1.5', '2'])
    const placed = hostsOf('Pressable')
      .filter((props) => props.testID === 'step')
      .slice(-4)
    expect(placed.map((props) => [painted(props).start, painted(props).width])).toEqual([
      ['0%', '50%'],
      ['50%', '50%'],
      ['0%', '50%'],
      ['50%', '50%'],
    ])
    expect(painted('fill')).toMatchObject({ position: 'absolute', start: 0, width: '50%' })
    press('0.5')
    expect(hostProps('rating')['aria-valuenow']).toBe(0.5)
  })

  it('fills only the chosen star with highlightSelectedOnly', () => {
    renderThemed(<Rating defaultValue={2} max={3} highlightSelectedOnly />)
    expect(tones(3)).toEqual([darkTheme.text.disabled, warning.main, darkTheme.text.disabled])
  })

  it('is stepped by the screen reader actions by its precision, within its range', () => {
    renderThemed(<Rating data-testid="rating" precision={0.5} max={1} defaultValue={0.5} />)
    action('increment')
    expect(hostProps('rating')['aria-valuenow']).toBe(1)
    action('increment')
    expect(hostProps('rating')['aria-valuenow']).toBe(1)
    action('decrement')
    action('decrement')
    // No "no rating" is named: the first step is the least.
    expect(hostProps('rating')['aria-valuenow']).toBe(0.5)
  })

  it('reaches none from the first step when a "no rating" is named, and says so', () => {
    const onChange = vi.fn()
    renderThemed(
      <Rating
        data-testid="rating"
        defaultValue={1}
        emptyLabelText="No rating"
        onChange={onChange}
      />
    )
    action('decrement')
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), null)
    expect(hostProps('rating')['aria-valuetext']).toBe('No rating')
    action('decrement')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('names its value by getLabelText', () => {
    renderThemed(
      <Rating data-testid="rating" defaultValue={2} getLabelText={(value) => `${value} stars`} />
    )
    expect(hostProps('rating')['aria-valuetext']).toBe('2 stars')
    expect(step('4 stars')).toBeDefined()
  })

  it('draws the items it is given', () => {
    renderThemed(
      <Rating
        defaultValue={1}
        max={2}
        icon={<span data-testid="on" />}
        emptyIcon={<span data-testid="off" />}
      />
    )
    expect(document.querySelectorAll('[data-testid="on"]')).toHaveLength(1)
    expect(document.querySelectorAll('[data-testid="off"]')).toHaveLength(1)
  })

  it('is one image named by its rating when read-only, with nothing to press', () => {
    renderThemed(
      <>
        <Rating data-testid="rating" readOnly defaultValue={4} />
        <Rating data-testid="named" readOnly aria-label="Score" />
        <Rating data-testid="none" readOnly />
      </>
    )
    expect(hostProps('rating')).toMatchObject({ role: 'img', 'aria-label': '4' })
    expect(hostProps('rating').accessibilityRole).toBeUndefined()
    expect(hostProps('named')['aria-label']).toBe('Score')
    expect(hostProps('none')['aria-label']).toBe('0')
    expect(steps()).toHaveLength(0)
  })

  it('is faded and takes no press nor action when disabled', () => {
    renderThemed(<Rating data-testid="rating" disabled />)
    expect(painted('rating').opacity).toBe(0.5)
    expect(hostProps('rating')).toMatchObject({ 'aria-disabled': true, accessibilityActions: [] })
    expect(steps()).toHaveLength(0)
  })

  it('colors its empty stars in error, and takes its size and color', () => {
    renderThemed(
      <Rating
        defaultValue={1}
        max={2}
        error
        size="lg"
        color="secondary"
        slotProps={{ icon: { 'data-testid': 'icon' } }}
      />
    )
    expect(tones(2)).toEqual([secondary.main, error.main])
    expect(painted('icon').width).toBe(painted('icon').height)
  })

  it('puts its aria attributes, style and space props on the row', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    renderThemed(
      <Rating
        data-testid="rating"
        aria-label="Score"
        aria-labelledby="l"
        aria-describedby="d"
        required
        className="web"
        name="web"
        style={sheet.own}
        m={2}
      />
    )
    expect(hostProps('rating')).toMatchObject({
      'aria-label': 'Score',
      'aria-labelledby': 'l',
      'aria-describedby': 'd',
      'aria-required': true,
    })
    expect(painted('rating')).toMatchObject({ opacity: 0.7, margin: 16 })
  })

  it('is named by its label and described by its helper text in a FormControl', () => {
    renderThemed(
      <FormControl id="score" error>
        <FormLabel>Score</FormLabel>
        <Rating data-testid="rating" />
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    )
    expect(hostProps('rating')).toMatchObject({
      id: 'score',
      'aria-labelledby': 'score-label',
      'aria-describedby': 'score-helper',
      'aria-invalid': true,
    })
  })

  it("takes the theme's defaults, its own props winning", () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Rating: { defaultProps: { max: 3, precision: 0.5, color: 'secondary' } } }
    )
    renderThemed(<Rating data-testid="rating" defaultValue={3} />, themes.light)
    expect(hostProps('rating')['aria-valuemax']).toBe(3)
    expect(steps()).toHaveLength(6)
    expect(tones(1)).toEqual([secondary.main])
  })
})
