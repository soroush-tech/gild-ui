// @vitest-environment node
// A bar rendered by `renderToString`: the page carries each value as the fallback of its CSS variable.
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme } from '@gild-ui/core/theme'
import { extractPageStyles } from '@umber-style/core'
import { getStyleCache } from '../engine'
import { ThemeProvider } from '../ThemeProvider'
import { LinearProgress } from './LinearProgress'

describe('LinearProgress on a server', () => {
  it('sends the value and the buffer with the page', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(ThemeProvider, { theme: darkTheme }, () =>
            h(LinearProgress, { variant: 'determinate', buffer: true, value: 30, valueBuffer: 60 })
          ),
      })
    )
    const { tag } = extractPageStyles(getStyleCache(), html)
    expect(tag).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 30%\) - 100%\)\)/)
    expect(tag).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 60%\) - 100%\)\)/)
  })
})
