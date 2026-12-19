// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { ThemeProvider } from '../theme/ThemeProvider'
import { LinearProgress } from './LinearProgress'

describe('LinearProgress on a server', () => {
  it('sends the value and the buffer with the page, as the fallbacks of their CSS variables', () => {
    const html = renderToString(
      <ThemeProvider theme={darkTheme}>
        <LinearProgress variant="determinate" buffer value={30} valueBuffer={60} />
      </ThemeProvider>
    )
    expect(html).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 30%\) - 100%\)\)/)
    expect(html).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 60%\) - 100%\)\)/)
  })
})
