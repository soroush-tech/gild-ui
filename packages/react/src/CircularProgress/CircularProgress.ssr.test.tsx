// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { circularProgressGeometry } from '@gild-ui/shared/styles/CircularProgress'
import { ThemeProvider } from '../theme/ThemeProvider'
import { CircularProgress } from './CircularProgress'

describe('CircularProgress on a server', () => {
  it('sends the arc of the value with the page, as the fallback of its CSS variable', () => {
    const html = renderToString(
      <ThemeProvider theme={darkTheme}>
        <CircularProgress variant="determinate" value={25} />
      </ThemeProvider>
    )
    const { dashOffset } = circularProgressGeometry({ thickness: 3.6, value: 25, min: 0, max: 100 })
    expect(html).toContain(`stroke-dashoffset:var(--gild-value-`)
    expect(html).toContain(`, ${dashOffset}px)`)
  })
})
