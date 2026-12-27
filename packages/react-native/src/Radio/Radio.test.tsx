import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Radio } from '.'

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

const rings = () => hostsOf('View').filter((view) => painted(view).borderRadius === 9999)

describe('Radio', () => {
  it('is a pressable radio to the screen reader, a row of its ring and its label', () => {
    renderThemed(
      <Radio data-testid="radio" slotProps={parts}>
        Apple
      </Radio>
    )
    const radio = hostProps('radio')
    expect(radio.role).toBe('radio')
    expect(radio['aria-checked']).toBe(false)
    expect(painted('radio')).toMatchObject({
      flexDirection: 'row',
      gap: points(darkTheme.space[1]),
    })
    expect(painted('icon')).toMatchObject({ width: 20, height: 20 })
    expect(painted(rings()[0])).toMatchObject({
      borderWidth: 1.5,
      borderColor: darkTheme.control.track,
    })
    expect(painted('label').color).toBe(darkTheme.text.initial)
  })

  it('is chosen once pressed, keeps it, and gives onChange the state as an input would', () => {
    const onChange = vi.fn()
    renderThemed(
      <Radio data-testid="radio" name="fruit" value="apple" color="primary" onChange={onChange} />
    )
    // Unchecked, the controls' track whatever the color.
    expect(painted(rings()[0]).borderColor).toBe(darkTheme.control.track)
    press('radio', { nativeEvent: {} })
    expect(hostProps('radio')['aria-checked']).toBe(true)
    // Chosen, the ring and its dot in the palette color.
    const [ring, dot] = rings().slice(-2)
    expect(painted(ring)).toMatchObject({ borderColor: darkTheme.palette.primary.main })
    expect(painted(dot)).toMatchObject({
      width: '50%',
      backgroundColor: darkTheme.palette.primary.main,
    })
    expect(onChange.mock.calls[0][0].target).toEqual({
      checked: true,
      name: 'fruit',
      value: 'apple',
      id: undefined,
    })
    press('radio')
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('is a group the app holds, and chooses without a listener', () => {
    function Group() {
      const [fruit, setFruit] = useState('apple')
      return ['apple', 'pear'].map((each) => (
        <Radio
          key={each}
          data-testid={each}
          value={each}
          checked={fruit === each}
          onChange={(event) => setFruit(event.target.value)}
        />
      ))
    }
    renderThemed(
      <>
        <Group />
        <Radio data-testid="free" />
      </>
    )
    press('pear')
    expect(hostProps('pear')['aria-checked']).toBe(true)
    expect(hostProps('apple')['aria-checked']).toBe(false)
    press('free')
    expect(hostProps('free')['aria-checked']).toBe(true)
  })

  it('takes its icons in the place of the drawing of their state', () => {
    renderThemed(
      <>
        <Radio icon={<output data-testid="off" />} checkedIcon={<output data-testid="no" />} />
        <Radio
          checked
          icon={<output data-testid="nor" />}
          checkedIcon={<output data-testid="on" />}
        />
      </>
    )
    expect(document.querySelector('[data-testid="off"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="on"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="no"]')).toBeNull()
    expect(document.querySelector('[data-testid="nor"]')).toBeNull()
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Radio: { defaultProps: { color: 'info' } } }
    )
    renderThemed(<Radio checked />, themes.light)
    expect(painted(rings()[0]).borderColor).toBe(darkTheme.palette.info.main)
  })

  it('takes its field from the FormControl and the Form around it, and is named by its label', () => {
    renderThemed(
      <Form textColor="primary" size="sm">
        <FormControl id="fruit" disabled color="error">
          <FormLabel>Fruit</FormLabel>
          <Radio data-testid="radio" slotProps={parts} />
          <Radio
            data-testid="named"
            aria-labelledby="own"
            aria-describedby="help"
            slotProps={parts}
          >
            Pear
          </Radio>
        </FormControl>
      </Form>
    )
    const radio = hostProps('radio')
    expect(radio.disabled).toBe(true)
    expect(radio['aria-labelledby']).toBe('fruit-label')
    expect(painted('radio')).toMatchObject({ opacity: 0.5 })
    // Unchecked, the controls' track whatever the field's color.
    expect(painted(rings()[0]).borderColor).toBe(darkTheme.control.track)
    expect(painted(rings()[1]).borderColor).toBe(darkTheme.control.track)
    expect(hostProps('named')['aria-labelledby']).toBe('own')
    expect(hostProps('named')).not.toHaveProperty('aria-describedby')
    expect(painted('label').color).toBe(darkTheme.text.primary)
  })

  it('takes style, the space props, inputProps, the slots and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 }, icon: { margin: 0 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Radio: { styleOverrides: { icon: { padding: 1 } } } }
    )
    renderThemed(
      <Radio
        data-testid="radio"
        style={sheet.own}
        className="ignored"
        mb={1}
        inputProps={{ 'aria-label': 'Apple', tabIndex: -1 }}
        slotProps={{
          ...parts,
          input: { 'aria-hint': 'input', style: sheet.icon },
          icon: { 'data-testid': 'icon', style: sheet.icon },
        }}
      />,
      themes.light
    )
    const radio = hostProps('radio')
    expect(radio['aria-label']).toBe('Apple')
    expect(radio['aria-hint']).toBe('input')
    expect(radio).not.toHaveProperty('tabIndex')
    expect(painted('radio')).toMatchObject({
      opacity: 0.25,
      marginBottom: points(darkTheme.space[1]),
    })
    expect(painted('icon')).toMatchObject({ margin: 0, padding: 1 })
  })
})
