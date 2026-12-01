import { render } from '@testing-library/react'
import { baseTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, painted } from '../../vitest.react-native'
import { View } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={baseTheme}>{ui}</ThemeProvider>)

// Every style of the list, in order, as one object: what the platform view paints.

describe('View', () => {
  it('is the platform view, with its style props resolved to the values of the theme', () => {
    renderThemed(<View data-testid="view" m={1} p={2} width="100px" borderRadius="md" />)
    expect(document.querySelector('[data-host="View"]')).not.toBeNull()
    expect(painted('view')).toEqual({ margin: 8, padding: 16, width: 100, borderRadius: 8 })
  })

  it('reads a color of the theme as the real value', () => {
    renderThemed(<View data-testid="view" bg="paper" borderColor="light" borderWidth="thin" />)
    expect(painted('view')).toMatchObject({
      backgroundColor: baseTheme.background.paper,
      borderWidth: 1,
    })
  })

  it('names itself to the platform by `data-testid`, and passes `aria-*` and `role` on', () => {
    renderThemed(<View data-testid="view" aria-label="Card" aria-hidden role="group" />)
    expect(hostProps('view')).toMatchObject({
      testID: 'view',
      'aria-label': 'Card',
      'aria-hidden': true,
      role: 'group',
    })
  })

  it('accepts `className` and `data-*` and does not pass them on', () => {
    renderThemed(<View data-testid="view" className="card" data-row="2" />)
    const props = hostProps('view')
    expect(props).not.toHaveProperty('className')
    expect(props).not.toHaveProperty('data-row')
    expect(props).not.toHaveProperty('data-testid')
  })

  it('takes `style` and `slotProps.root` after its own styles, the `style` last', () => {
    const { slot, own } = StyleSheet.create({ slot: { opacity: 0.5 }, own: { opacity: 0.25 } })
    renderThemed(
      <View
        data-testid="view"
        slotProps={{ root: { style: slot, 'aria-label': 'slot' } }}
        style={own}
      />
    )
    expect(hostProps('view')).toMatchObject({ 'aria-label': 'slot' })
    expect(painted('view').opacity).toBe(0.25)
  })

  it('takes the styles `theme.components.View` gives it', () => {
    const theme = {
      ...baseTheme,
      components: { View: { styleOverrides: { root: { opacity: 0.3 } } } },
    }
    render(
      <ThemeProvider theme={theme}>
        <View data-testid="view" />
      </ThemeProvider>
    )
    expect(painted('view').opacity).toBe(0.3)
  })
})
