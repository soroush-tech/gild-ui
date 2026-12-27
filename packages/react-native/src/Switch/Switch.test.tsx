import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { configureWithMotion, testDriver } from '../transition/describeTransition'
import { Switch } from '.'

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))
const press = (testID: string, event: object = {}) => act(() => call(testID, 'onPress', event))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const parts = {
  track: { 'data-testid': 'track' },
  thumb: { 'data-testid': 'thumb' },
  label: { 'data-testid': 'label' },
}

const { palette, text, control } = darkTheme
/** The views drawn so far, the latest last; the pill of an outside track, and the marks of an inside one. */
const views = () => hostsOf('View')
const pill = () =>
  views().findLast((view) => painted(view).position === 'absolute' && painted(view).left === 0)
const marksOf = () =>
  views().filter((view) => painted(view).position === 'absolute' && painted(view).top === 0)

/** The layout transition the thumb is given for the change of its frame. */
const thumbMove = () => hostProps('thumb').layout

describe('Switch', () => {
  it('is a pressable switch to the screen reader: an outside track, its thumb at the start, its label', () => {
    renderThemed(
      <Switch data-testid="switch" slotProps={parts}>
        Wi-Fi
      </Switch>
    )
    const root = hostProps('switch')
    expect(root.role).toBe('switch')
    expect(root['aria-checked']).toBe(false)
    expect(root.disabled).toBe(false)
    expect(painted('switch')).toMatchObject({
      flexDirection: 'row',
      paddingLeft: 8,
      paddingTop: 4,
      gap: points(darkTheme.space[1]),
    })
    expect(painted('track')).toMatchObject({ width: 40, height: 22, justifyContent: 'flex-start' })
    expect(painted('track')).not.toHaveProperty('backgroundColor')
    expect(painted(pill()!)).toMatchObject({
      top: 3,
      height: 16,
      borderRadius: 9999,
      // The controls' own track colour, as the shared styles draw it.
      backgroundColor: control.track,
    })
    expect(painted(pill()!)).not.toHaveProperty('borderWidth')
    expect(painted('thumb')).toMatchObject({
      width: 22,
      marginHorizontal: -2,
      backgroundColor: darkTheme.control.thumb,
      shadowColor: darkTheme.shadow.color,
    })
    expect(painted('label').color).toBe(darkTheme.text.initial)
  })

  // iOS draws no shadow outside a view that cuts off its content, and a light thumb on a light page is
  // outlined by its shadow alone: the thumb draws its shadow and does not clip (its marks fit inside it).
  it('draws the shadow of its thumb, which does not cut off its content', () => {
    renderThemed(<Switch slotProps={parts} />)
    expect(painted('thumb')).toMatchObject({ shadowColor: darkTheme.shadow.color, elevation: 1 })
    expect(painted('thumb').overflow).toBeUndefined()
  })

  it('keeps its own state from defaultChecked, the thumb at the end, and gives onChange the state', () => {
    const onChange = vi.fn()
    renderThemed(
      <Switch
        data-testid="switch"
        id="wifi"
        defaultChecked
        color="primary"
        onChange={onChange}
        slotProps={parts}
      />
    )
    expect(hostProps('switch')['aria-checked']).toBe(true)
    expect(painted('track').justifyContent).toBe('flex-end')
    // On, its palette color: a dark track, a light thumb.
    expect(painted(pill()!).backgroundColor).toBe(palette.primary.dark)
    expect(painted('thumb').backgroundColor).toBe(palette.primary.light)
    press('switch', { nativeEvent: {} })
    expect(hostProps('switch')['aria-checked']).toBe(false)
    expect(onChange.mock.calls[0][0].target).toEqual({ checked: false, id: 'wifi' })
  })

  it('stays as checked says, and toggles without a listener', () => {
    function Controlled() {
      const [on, setOn] = useState(false)
      return (
        <Switch
          data-testid="model"
          checked={on}
          onChange={(event) => setOn(event.target.checked)}
        />
      )
    }
    renderThemed(
      <>
        <Controlled />
        <Switch data-testid="fixed" checked />
        <Switch data-testid="free" />
      </>
    )
    press('model')
    press('fixed')
    press('free')
    expect(hostProps('model')['aria-checked']).toBe(true)
    expect(hostProps('fixed')['aria-checked']).toBe(true)
    expect(hostProps('free')['aria-checked']).toBe(true)
  })

  it('draws its marks in the thumb outside, in the colors of its state', () => {
    renderThemed(<Switch data-testid="switch" marked color="success" slotProps={parts} />)
    const cross = views().filter((view) => painted(view).height === 2)
    expect(cross).toHaveLength(2)
    // Off, the cross in the thumb is the track's colour; on, the check is the color's contrastText.
    expect(painted(cross[0])).toMatchObject({
      backgroundColor: control.track,
      width: 22 * 0.6 * 0.7,
    })
    press('switch')
    const check = views().findLast((view) => painted(view).borderBottomWidth === 2)!
    expect(painted(check)).toMatchObject({
      borderColor: palette.success.contrastText,
      width: 22 * 0.6 * 0.35,
    })
  })

  it("draws a rounded switch in the theme's radius, kept under half of each side", () => {
    renderThemed(<Switch shape="rounded" variant="inside" size="sm" slotProps={parts} />)
    expect(painted('track')).toMatchObject({ width: 32, height: 18, borderRadius: 7 })
    expect(painted('thumb').borderRadius).toBe(5)
  })

  it('draws a rounded outside switch, its pill and its thumb', () => {
    renderThemed(<Switch shape="rounded" size="lg" slotProps={parts} />)
    expect(painted(pill()!).borderRadius).toBe(7)
    expect(painted('thumb').borderRadius).toBe(8)
  })

  it('draws an inside track as the pill, its marks on it, the variant of the theme', () => {
    const theme = createTheme(darkTheme, { defaults: { switchVariant: 'inside', bg: 'paper' } })
    renderThemed(<Switch data-testid="switch" marked size="sm" slotProps={parts} />, theme)
    expect(painted('switch')).not.toHaveProperty('paddingLeft')
    expect(painted('track')).toMatchObject({
      width: 32,
      height: 18,
      borderRadius: 9999,
      backgroundColor: darkTheme.background.paper,
      // A surface of its own is edged in the track colour, so it reads on the same surface.
      borderWidth: 1,
      borderColor: control.track,
    })
    expect(pill()).toBeUndefined()
    // Laid out inside the edge, the thumb keeps its place from the outer edge.
    expect(painted('thumb')).toMatchObject({ width: 14, marginHorizontal: 1 })
    const [start, end] = marksOf()
    // Each in the half the thumb leaves: a thumb wide, from the gap.
    expect(painted(start)).toMatchObject({ start: 2, width: 14, alignItems: 'center' })
    expect(painted(end)).toMatchObject({ end: 2, width: 14 })
    // No color: `default`, checked in its pair as any color.
    press('switch')
    expect(painted('track').backgroundColor).toBe(palette.default.dark)
    expect(painted('track').borderColor).toBe(palette.default.dark)
    expect(painted('thumb').backgroundColor).toBe(palette.default.light)
  })

  it('keeps a fixed thumb or track as it is off, given or from the theme', () => {
    const { unmount } = renderThemed(
      <Switch data-testid="switch" checked hasFixedThumb slotProps={parts} />
    )
    expect(painted(pill()!).backgroundColor).toBe(palette.default.dark)
    expect(painted('thumb').backgroundColor).toBe(control.thumb)
    unmount()
    const themes = defineThemes(
      { light: darkTheme },
      { Switch: { defaultProps: { hasFixedTrack: true } } }
    )
    renderThemed(<Switch data-testid="switch" checked slotProps={parts} />, themes.light)
    expect(painted(pill()!).backgroundColor).toBe(control.track)
    // With the track alone fixed, the thumb is the color's main.
    expect(painted('thumb').backgroundColor).toBe(palette.default.main)
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Switch: { defaultProps: { color: 'info' } } }
    )
    renderThemed(<Switch data-testid="switch" checked slotProps={parts} />, themes.light)
    expect(painted(pill()!).backgroundColor).toBe(palette.info.dark)
    expect(painted('thumb').backgroundColor).toBe(palette.info.light)
  })

  it('takes its icons in the thumb, for their state', () => {
    renderThemed(
      <>
        <Switch icon={<output data-testid="off" />} checkedIcon={<output data-testid="no" />} />
        <Switch
          checked
          icon={<output data-testid="nor" />}
          checkedIcon={<output data-testid="on" />}
        />
        <Switch checked />
      </>
    )
    expect(document.querySelector('[data-testid="off"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="on"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="no"]')).toBeNull()
    expect(document.querySelector('[data-testid="nor"]')).toBeNull()
  })

  it('takes its field from the FormControl and the Form around it, and is named by its label', () => {
    renderThemed(
      <Form textColor="primary" size="lg">
        <FormControl id="wifi" disabled color="error">
          <FormLabel>Wi-Fi</FormLabel>
          <Switch data-testid="switch" slotProps={parts} />
          <Switch
            data-testid="named"
            aria-labelledby="own"
            aria-describedby="help"
            slotProps={parts}
          >
            On
          </Switch>
        </FormControl>
      </Form>
    )
    expect(hostProps('switch').disabled).toBe(true)
    expect(hostProps('switch')['aria-labelledby']).toBe('wifi-label')
    expect(painted('switch').opacity).toBe(0.5)
    expect(painted('track').width).toBe(46)
    // Off, the group's thumb whatever the color.
    expect(painted('thumb').backgroundColor).toBe(darkTheme.control.thumb)
    expect(hostProps('named')['aria-labelledby']).toBe('own')
    expect(hostProps('named')).not.toHaveProperty('aria-describedby')
    expect(painted('label').color).toBe(text.primary)
  })

  it('takes edge, bg, style, the space props, the slots and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 }, thumb: { margin: 0 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Switch: { styleOverrides: { track: { padding: 1 } } } }
    )
    renderThemed(
      <>
        <Switch
          data-testid="switch"
          aria-label="Wi-Fi"
          edge="end"
          bg="default"
          disableRipple
          style={sheet.own}
          className="ignored"
          mt={1}
          slotProps={{
            ...parts,
            input: { 'aria-hint': 'input', style: sheet.thumb, className: 'ignored' },
            thumb: { 'data-testid': 'thumb', style: sheet.thumb },
          }}
        />
        <Switch data-testid="start" edge="start" />
      </>,
      themes.light
    )
    const root = hostProps('switch')
    expect(root['aria-label']).toBe('Wi-Fi')
    expect(root['aria-hint']).toBe('input')
    expect(painted('switch')).toMatchObject({
      opacity: 0.25,
      marginEnd: -8,
      marginTop: points(darkTheme.space[1]),
    })
    expect(painted('start')).toMatchObject({ marginStart: -8 })
    expect(painted('track')).toMatchObject({ padding: 1 })
    expect(painted('thumb')).toMatchObject({ margin: 0 })
    expect(
      views().some(
        (view) =>
          painted(view).left === 0 &&
          painted(view).backgroundColor === darkTheme.background.default &&
          painted(view).borderWidth === 1
      )
    ).toBe(true)
  })

  // On the web the thumb moves by a transform; a phone lays it out at the start or the end of its track
  // (so it follows the direction), and the platform animates the change of its frame.
  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    it("moves its thumb as the platform animates the change of its frame, over the web's time", () => {
      renderThemed(<Switch data-testid="sw" slotProps={parts} />)
      expect(thumbMove()).toMatchObject({ duration: 150 })
      press('sw')
      expect(painted('track').justifyContent).toBe('flex-end')
      expect(thumbMove()).toMatchObject({ duration: 150 })
      expect(testDriver.layoutTransition).toHaveBeenLastCalledWith({
        duration: 150,
        easing: expect.any(Function),
        delay: 0,
      })
      // Its thumb is laid out, not moved by a transform, which a phone would not mirror.
      expect(painted('thumb').transform).toBeUndefined()
    })

    it('moves an inside thumb over the longer time of the web', () => {
      renderThemed(<Switch slotProps={parts} variant="inside" />)
      expect(thumbMove()).toMatchObject({ duration: 300 })
    })

    it('fades the colours of its track and its thumb, as the web does', () => {
      renderThemed(<Switch data-testid="sw" slotProps={parts} />)
      expect(painted('thumb').transition).toBe('background-color 150ms ease')
      expect(painted(pill()!).transition).toBe('background-color 150ms ease')
      // An outside track draws no colour of its own: its pill does.
      expect(painted('track').transition).toBe('none 0ms ease')
      renderThemed(<Switch slotProps={{ track: { 'data-testid': 'inside' } }} variant="inside" />)
      expect(painted('inside').transition).toBe('background-color 300ms ease')
    })

    it('moves and fades at once for a user who asked for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      renderThemed(<Switch data-testid="sw" slotProps={parts} />)
      await act(async () => {})
      expect(thumbMove()).toMatchObject({ duration: 0 })
      expect(painted('thumb').transition).toBeUndefined()
    })
  })

  // Last: the engine, reset for each test, keeps no driver of the tests above.
  it('moves its thumb at once with no motion driver, given no layout transition', () => {
    renderThemed(<Switch data-testid="sw" slotProps={parts} />)
    press('sw')
    expect(painted('track').justifyContent).toBe('flex-end')
    expect(thumbMove()).toBeUndefined()
  })
})
