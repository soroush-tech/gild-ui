// @vitest-environment node
// A ring rendered by `renderToString`: the page carries the arc as the fallback of its CSS variable.
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme } from '@gild-ui/core/theme'
import { extractPageStyles } from '@umber-style/core'
import { circularProgressGeometry } from '@gild-ui/shared/styles/CircularProgress'
import { getStyleCache } from '../engine'
import { ThemeProvider } from '../ThemeProvider'
import { CircularProgress } from './CircularProgress'

describe('CircularProgress on a server', () => {
  it('sends the arc of the value with the page', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(ThemeProvider, { theme: darkTheme }, () =>
            h(CircularProgress, { variant: 'determinate', value: 25 })
          ),
      })
    )
    const { dashOffset } = circularProgressGeometry({ thickness: 3.6, value: 25, min: 0, max: 100 })
    expect(extractPageStyles(getStyleCache(), html).tag).toContain(
      `stroke-dashoffset:var(--gild-value-`
    )
    expect(extractPageStyles(getStyleCache(), html).tag).toContain(`, ${dashOffset}px)`)
  })
})
