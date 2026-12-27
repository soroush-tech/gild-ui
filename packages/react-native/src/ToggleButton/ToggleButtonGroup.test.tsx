import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, hostProps, painted } from '#root/vitest.react-native'
import { ToggleButton, ToggleButtonGroup, type ToggleButtonGroupProps } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

type Selection = ToggleButtonGroupProps['value']

function Controlled({
  initial,
  ...props
}: Omit<ToggleButtonGroupProps, 'value'> & { initial: Selection }) {
  const [value, setValue] = useState(initial)
  return (
    <ToggleButtonGroup data-testid="group" value={value} onChange={setValue} {...props}>
      <ToggleButton data-testid="a" value="a">
        A
      </ToggleButton>
      <ToggleButton data-testid="b" value="b">
        B
      </ToggleButton>
    </ToggleButtonGroup>
  )
}

const checked = () => ['a', 'b'].map((id) => hostProps(id)['aria-checked'])

describe('ToggleButtonGroup', () => {
  it('is a ButtonGroup of outlined buttons, none selected by default', () => {
    renderThemed(
      <ToggleButtonGroup data-testid="group" aria-label="Align">
        <ToggleButton data-testid="a" value="a">
          A
        </ToggleButton>
        <ToggleButton data-testid="b" value="b">
          B
        </ToggleButton>
      </ToggleButtonGroup>
    )
    expect(hostProps('group')).toMatchObject({ role: 'group', 'aria-label': 'Align' })
    expect(checked()).toEqual([false, false])
    // The second button's seam is the group's, as the first one's start edge is its own.
    expect(painted('b')).toMatchObject({ borderStartColor: 'transparent' })
    // A press with no listener changes nothing.
    act(() => call('a', 'onPress', {}))
    expect(checked()).toEqual([false, false])
  })

  it("gives its buttons the theme's defaultProps color when it has none", () => {
    const themes = defineThemes(
      { light: darkTheme },
      { ToggleButtonGroup: { defaultProps: { color: 'info' } } }
    )
    renderThemed(<Controlled initial="a" isExclusive />, themes.light)
    expect(painted('a')).toMatchObject({ borderColor: darkTheme.palette.info.main })
  })

  it('selects one value at a time when exclusive', () => {
    renderThemed(<Controlled initial="a" isExclusive />)
    expect(checked()).toEqual([true, false])
    act(() => call('b', 'onPress', {}))
    expect(checked()).toEqual([false, true])
    act(() => call('b', 'onPress', {}))
    expect(checked()).toEqual([false, false])
  })

  it('selects several values otherwise, and closes the edge of a selected button', () => {
    renderThemed(<Controlled initial={['a']} color="primary" />)
    act(() => call('b', 'onPress', {}))
    expect(checked()).toEqual([true, true])
    expect(painted('b')).toMatchObject({
      borderStartColor: darkTheme.palette.primary.main,
      borderColor: darkTheme.palette.primary.main,
    })
    act(() => call('a', 'onPress', {}))
    expect(checked()).toEqual([false, true])
  })

  it('takes its own style and gives its look to its buttons', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(<Controlled initial={null} orientation="vertical" style={sheet.own} disabled />)
    expect(painted('group')).toMatchObject({ flexDirection: 'column', opacity: 0.5 })
    expect(hostProps('a').disabled).toBe(true)
  })
})
