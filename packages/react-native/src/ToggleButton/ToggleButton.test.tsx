import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { alpha } from '@umber-style/react-native'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { ButtonGroup } from '../ButtonGroup'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { ToggleButton } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { palette, text, border } = darkTheme
const textColor = (content: string) =>
  painted(hostsOf('Text').findLast((host) => host.children === content) ?? {})

describe('ToggleButton', () => {
  it('is an outlined button of the neutral color, a toggle that is off', () => {
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold">
        Bold
      </ToggleButton>
    )
    expect(hostProps('toggle')).toMatchObject({ role: 'togglebutton', 'aria-checked': false })
    expect(painted('toggle')).toMatchObject({
      backgroundColor: 'transparent',
      borderColor: border.light,
    })
    expect(textColor('Bold')).toMatchObject({ color: text.primary })
  })

  it('fills a selected toggle in its color, its label and edges in that color', () => {
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold" isSelected color="primary">
        Bold
      </ToggleButton>
    )
    expect(hostProps('toggle')['aria-checked']).toBe(true)
    expect(painted('toggle')).toMatchObject({
      backgroundColor: alpha(palette.primary.main, 0.16),
      borderColor: palette.primary.main,
    })
    // Alone, its border is every edge: there is no seam to write again.
    expect(painted('toggle')).not.toHaveProperty('borderStartColor')
    expect(painted('toggle')).not.toHaveProperty('borderTopColor')
    expect(textColor('Bold')).toMatchObject({ color: palette.primary.main })
  })

  it('writes a selected toggle in the neutral color in that color', () => {
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold" isSelected>
        Bold
      </ToggleButton>
    )
    expect(painted('toggle')).toMatchObject({ borderColor: palette.default.main })
    expect(textColor('Bold')).toMatchObject({ color: palette.default.main })
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    const themes = defineThemes(
      { light: darkTheme },
      { ToggleButton: { defaultProps: { color: 'info' } } }
    )
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold" isSelected>
        Bold
      </ToggleButton>,
      themes.light
    )
    expect(painted('toggle')).toMatchObject({ borderColor: palette.info.main })
  })

  it("writes its joined edge in a group after its border: the group's seam, or its color when selected", () => {
    renderThemed(
      <>
        <ButtonGroup>
          <ToggleButton data-testid="first" value="a" isSelected color="primary">
            A
          </ToggleButton>
          <ToggleButton data-testid="off" value="b">
            B
          </ToggleButton>
          <ToggleButton data-testid="on" value="c" isSelected color="primary">
            C
          </ToggleButton>
        </ButtonGroup>
        <ButtonGroup orientation="vertical">
          <ToggleButton value="d">D</ToggleButton>
          <ToggleButton data-testid="below" value="e" isSelected color="primary">
            E
          </ToggleButton>
        </ButtonGroup>
      </>
    )
    expect(painted('first')).not.toHaveProperty('borderStartColor')
    expect(painted('off')).toMatchObject({
      borderColor: border.light,
      borderStartColor: 'transparent',
    })
    expect(painted('on')).toMatchObject({
      borderColor: palette.primary.main,
      borderStartColor: palette.primary.main,
    })
    expect(painted('below')).toMatchObject({
      borderColor: palette.primary.main,
      borderTopColor: palette.primary.main,
    })
  })

  it('leaves a content that is not text as it is', () => {
    renderThemed(
      <ToggleButton value="check" aria-label="Check">
        <span data-testid="icon" />
      </ToggleButton>
    )
    expect(document.querySelector('[data-testid="icon"]')).not.toBeNull()
  })

  it('calls onClick, then onChange with its value, on a press', () => {
    const order: string[] = []
    renderThemed(
      <ToggleButton
        data-testid="toggle"
        value="a"
        onClick={() => order.push('click')}
        onChange={(value) => order.push(`change:${value}`)}
      >
        A
      </ToggleButton>
    )
    act(() => call('toggle', 'onPress', {}))
    expect(order).toEqual(['click', 'change:a'])
    // A press needs no listener.
    renderThemed(
      <ToggleButton data-testid="bare" value="b">
        B
      </ToggleButton>
    )
    act(() => call('bare', 'onPress', {}))
  })

  it('takes the color of its ButtonGroup, and its own style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <ButtonGroup color="secondary">
        <ToggleButton data-testid="grouped" value="a" isSelected style={sheet.own}>
          A
        </ToggleButton>
      </ButtonGroup>
    )
    expect(painted('grouped')).toMatchObject({
      borderColor: palette.secondary.main,
      opacity: 0.5,
    })
  })
})
