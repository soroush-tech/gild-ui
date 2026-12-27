import { Component, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button } from '../Button'
import { Paper } from '../Paper'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { withTheme } from '@gild-ui/react-core/styleEngine'
import { StyleSheet, useStyle, withStyle } from '@gild-ui/react-core/style/styled'

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>
)

describe('withTheme', () => {
  it('hands a function component and a class component the active theme', () => {
    function Base({ theme }: { theme: Theme }) {
      return <span data-testid="fn">{theme.name}</span>
    }
    class ClassBase extends Component<{ theme: Theme }> {
      render() {
        return <span data-testid="class">{this.props.theme.name}</span>
      }
    }
    const Themed = withTheme(Base)
    const ThemedClass = withTheme(ClassBase)
    render(
      <>
        <Themed />
        <ThemedClass />
      </>,
      { wrapper }
    )
    expect(screen.getByTestId('fn').textContent).toBe(darkTheme.name)
    expect(screen.getByTestId('class').textContent).toBe(darkTheme.name)
  })
})

describe('a handle of a sheet of the theme', () => {
  const sheet = StyleSheet.create((theme) => ({
    card: { opacity: 0.5, color: theme.text.primary },
    wide: { width: '100%' },
  }))

  it('is resolved by the style prop with no hook, as the entry of useStyle is', () => {
    function ViaHook() {
      return <Paper data-testid="hook" style={useStyle(sheet).card} />
    }
    render(
      <>
        <Paper data-testid="handle" style={sheet.card} />
        <ViaHook />
      </>,
      { wrapper }
    )
    const handle = screen.getByTestId('handle')
    expect(handle.className).toBe(screen.getByTestId('hook').className)
    expect(getComputedStyle(handle).opacity).toBe('0.5')
  })

  it('works in a list with a condition that is off, and in the style of a slot', () => {
    render(
      <>
        <Paper data-testid="list" style={[sheet.card, false, sheet.wide]} />
        <Button data-testid="slot" slotProps={{ root: { style: sheet.card } }} />
      </>,
      { wrapper }
    )
    const element = screen.getByTestId('list')
    expect(getComputedStyle(element).opacity).toBe('0.5')
    expect(getComputedStyle(element).width).toBe('100%')
    expect(getComputedStyle(screen.getByTestId('slot')).opacity).toBe('0.5')
  })
})

describe('withStyle', () => {
  const sheet = StyleSheet.create((theme) => ({
    card: { opacity: 0.25, color: theme.text.primary },
  }))

  it('hands a class component the entries of the sheet as `styles`', () => {
    class Panel extends Component<{
      title: string
      styles: { card: ReturnType<typeof useStyle>['card'] }
    }> {
      render() {
        return (
          <Paper data-testid="panel" style={this.props.styles.card}>
            {this.props.title}
          </Paper>
        )
      }
    }
    const Styled = withStyle(sheet)(Panel)
    render(<Styled title="hi" />, { wrapper })
    const panel = screen.getByTestId('panel')
    expect(panel.textContent).toBe('hi')
    expect(getComputedStyle(panel).opacity).toBe('0.25')
  })
})
