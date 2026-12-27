import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Checkbox } from '.'

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))
const press = (testID: string, event: object = {}) => act(() => call(testID, 'onPress', event))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const parts = {
  root: { 'data-testid': 'root' },
  icon: { 'data-testid': 'icon' },
  label: { 'data-testid': 'label' },
}

/** The check mark drawn in a checked box. */
const checkMark = () => hostsOf('View').find((view) => painted(view).borderBottomWidth === 2)
const boxes = () => hostsOf('View').filter((view) => painted(view).borderRadius !== undefined)

describe('Checkbox', () => {
  it('is a pressable checkbox to the screen reader, a row of its frame and its label', () => {
    renderThemed(
      <Checkbox data-testid="box" slotProps={parts}>
        Accept
      </Checkbox>
    )
    const box = hostProps('box')
    expect(box.role).toBe('checkbox')
    expect(box['aria-checked']).toBe(false)
    expect(box.disabled).toBe(false)
    expect(box).not.toHaveProperty('color')
    expect(painted('box')).toMatchObject({
      flexDirection: 'row',
      alignSelf: 'flex-start',
      gap: points(darkTheme.space[1]),
    })
    expect(painted('icon')).toMatchObject({ width: 20, height: 20 })
    // The label in the text color of the theme; the frame in the controls' track.
    expect(painted('label').color).toBe(darkTheme.text.initial)
    expect(document.querySelector('[data-testid="label"]')?.textContent).toBe('Accept')
    expect(painted(boxes()[0])).toMatchObject({
      borderWidth: 1.5,
      borderColor: darkTheme.control.track,
    })
  })

  it('keeps its own state from defaultChecked, and gives onChange the state as an input would', () => {
    const onChange = vi.fn()
    renderThemed(
      <Checkbox data-testid="box" defaultChecked name="terms" value="yes" onChange={onChange} />
    )
    expect(hostProps('box')['aria-checked']).toBe(true)
    // Checked with no color: the palette's neutral, as any color.
    expect(painted(boxes()[0]).backgroundColor).toBe(darkTheme.palette.default.main)
    expect(painted(checkMark()!)).toMatchObject({
      borderColor: darkTheme.palette.default.contrastText,
      width: '30%',
      transform: 'rotate(45deg)',
    })
    press('box', { nativeEvent: {} })
    expect(hostProps('box')['aria-checked']).toBe(false)
    expect(onChange.mock.calls[0][0].target).toEqual({
      checked: false,
      name: 'terms',
      value: 'yes',
      id: undefined,
    })
    expect(onChange.mock.calls[0][0].nativeEvent).toEqual({})
  })

  it('stays as checked says, and toggles without a listener', () => {
    function Controlled() {
      const [on, setOn] = useState(false)
      return (
        <Checkbox
          data-testid="box"
          checked={on}
          onChange={(event) => setOn(event.target.checked)}
        />
      )
    }
    renderThemed(
      <>
        <Controlled />
        <Checkbox data-testid="fixed" checked />
        <Checkbox data-testid="free" />
      </>
    )
    press('box')
    expect(hostProps('box')['aria-checked']).toBe(true)
    press('fixed')
    expect(hostProps('fixed')['aria-checked']).toBe(true)
    press('free')
    expect(hostProps('free')['aria-checked']).toBe(true)
  })

  it('is mixed when indeterminate, a dash on the filled box', () => {
    renderThemed(<Checkbox data-testid="box" indeterminate checked color="primary" />)
    expect(hostProps('box')['aria-checked']).toBe('mixed')
    const [box, dash] = boxes()
    expect(painted(box).backgroundColor).toBe(darkTheme.palette.primary.main)
    expect(painted(dash)).toMatchObject({
      width: '50%',
      backgroundColor: darkTheme.palette.primary.contrastText,
    })
  })

  it('takes its icons in the place of the drawing of their state', () => {
    const { rerender } = renderThemed(
      <Checkbox icon={<output data-testid="off" />} checkedIcon={<output data-testid="on" />} />
    )
    expect(document.querySelector('[data-testid="off"]')).not.toBeNull()
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Checkbox
          checked
          icon={<output data-testid="off" />}
          checkedIcon={<output data-testid="on" />}
        />
      </ThemeProvider>
    )
    expect(document.querySelector('[data-testid="on"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="off"]')).toBeNull()
  })

  it('takes its field from the FormControl and the Form around it, and is named by its label', () => {
    renderThemed(
      <Form textColor="primary" size="lg">
        <FormControl id="terms" disabled fullWidth color="success">
          <FormLabel>Terms</FormLabel>
          <Checkbox data-testid="box" defaultChecked slotProps={parts} />
        </FormControl>
      </Form>
    )
    const box = hostProps('box')
    expect(box.disabled).toBe(true)
    expect(box['aria-labelledby']).toBe('terms-label')
    expect(painted('box')).toMatchObject({ opacity: 0.5, alignSelf: 'stretch' })
    expect(painted('icon')).toMatchObject({ width: 24 })
    expect(painted(boxes()[0]).backgroundColor).toBe(darkTheme.palette.success.main)
  })

  it('draws an unchecked box in the controls track, whatever its color', () => {
    renderThemed(
      <Checkbox color="primary" slotProps={parts}>
        Accept
      </Checkbox>
    )
    expect(painted(boxes()[0]).borderColor).toBe(darkTheme.control.track)
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Checkbox: { defaultProps: { color: 'info' } } }
    )
    renderThemed(<Checkbox defaultChecked />, themes.light)
    expect(painted(boxes()[0]).backgroundColor).toBe(darkTheme.palette.info.main)
  })

  it('takes its own props over the field, and its label the field text color', () => {
    renderThemed(
      <FormControl id="terms" textColor="primary">
        <FormLabel>Terms</FormLabel>
        <Checkbox data-testid="box" aria-labelledby="own" aria-describedby="help" slotProps={parts}>
          Accept
        </Checkbox>
      </FormControl>
    )
    expect(hostProps('box')['aria-labelledby']).toBe('own')
    expect(hostProps('box')).not.toHaveProperty('aria-describedby')
    expect(painted('label').color).toBe(darkTheme.text.primary)
  })

  it('takes style, the space props, the slots and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 }, icon: { margin: 0 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Checkbox: { styleOverrides: { label: { letterSpacing: 1 } } } }
    )
    renderThemed(
      <Checkbox
        data-testid="box"
        aria-label="Accept"
        style={sheet.own}
        className="ignored"
        mt={2}
        slotProps={{
          ...parts,
          input: { 'aria-hint': 'input', style: sheet.icon, className: 'ignored' },
          icon: { 'data-testid': 'icon', style: sheet.icon },
        }}
      >
        Accept
      </Checkbox>,
      themes.light
    )
    const box = hostProps('box')
    expect(box['aria-label']).toBe('Accept')
    expect(box['aria-hint']).toBe('input')
    expect(painted('box')).toMatchObject({ opacity: 0.25, marginTop: points(darkTheme.space[2]) })
    expect(painted('icon')).toMatchObject({ margin: 0 })
    expect(painted('label')).toMatchObject({ letterSpacing: 1 })
  })
})
