import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { lightTheme } from '@gild-ui/core/theme'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { ThemeProvider } from '#src/theme/ThemeProvider'
import { WithComponents } from './storiesTheme'

function Probe() {
  const theme = useTheme()
  return (
    <output>
      {theme.name}:{JSON.stringify(theme.components)}
    </output>
  )
}

describe('WithComponents', () => {
  it("adds the story's components to the theme of the page", () => {
    const components = { Button: { defaultProps: { size: 'sm' } } } as const
    render(
      <ThemeProvider theme={lightTheme}>
        <WithComponents components={components}>
          <Probe />
        </WithComponents>
      </ThemeProvider>
    )
    expect(screen.getByRole('status')).toHaveTextContent(`light:${JSON.stringify(components)}`)
  })
})
