import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { View } from '../View'
import { painted } from '../../vitest.react-native'
import * as root from '..'
import { styled } from '.'

// A theme with a look for a component of the app's own, `Card`: what `styled(..., { name })` reads.
const theme = {
  ...darkTheme,
  components: {
    Card: {
      styleOverrides: { root: { padding: 4 }, header: { margin: 2 } },
      variants: [{ props: { tone: 'loud' }, style: { borderWidth: 2 } }],
    },
  },
} as never

const Card = styled(View, { name: 'Card' })<{ tone?: string }>({ opacity: 0.5 })
const CardHeader = styled(View, { name: 'Card', slot: 'header' })()

describe('styled', () => {
  it('is the one of the root entry', () => {
    expect(root.styled).toBe(styled)
  })

  it('applies the looks of `theme.components` after the own style, the variants that match too', () => {
    render(
      <ThemeProvider theme={theme}>
        <Card data-testid="loud" tone="loud" />
        <Card data-testid="quiet" />
        <CardHeader data-testid="header" />
      </ThemeProvider>
    )
    expect(painted('loud')).toMatchObject({ opacity: 0.5, padding: 4, borderWidth: 2 })
    expect(painted('quiet')).toMatchObject({ opacity: 0.5, padding: 4 })
    expect(painted('quiet')).not.toHaveProperty('borderWidth')
    expect(painted('header')).toMatchObject({ margin: 2 })
  })
})
