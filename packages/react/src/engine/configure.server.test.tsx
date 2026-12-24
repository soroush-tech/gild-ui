// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import { describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { styled } from '@gild-ui/react-core/style/styled'
import { configure } from './configure'
import { styleServer } from '../server'

// A classic server render with no `CacheProvider`: the engine writes the style elements of the classes
// into the HTML unless `configure` turns them off, for a server that puts the CSS into the head itself.
// Then the outermost provider names its root in a `<meta>` marker, which the extraction reads, so the page
// gets the root theme of its own markup.
const Badge = styled('span')(({ theme }) => ({ color: theme.palette.primary.main }))

const render = () =>
  renderToString(
    <ThemeProvider theme={darkTheme}>
      <Badge>hello</Badge>
    </ThemeProvider>
  )

describe('configure on a server', () => {
  it('writes the style elements of the classes by default', () => {
    resetForTests()
    configure({ serverTheme: darkTheme })
    expect(render()).toMatch(/^<style data-precedence="gild"[^>]*>.*:root/)
  })

  it('writes none with hasServerStyleElements: false, and the server extracts the CSS itself', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, hasServerStyleElements: false })
    const html = render()
    expect(html).toMatch(
      /^<meta name="gild-root" content="gild-root-[a-z0-9]+"\/><span class="gild-[a-z0-9]+">hello<\/span>$/
    )
    const [, id] = /class="(gild-[a-z0-9]+)"/.exec(html)!
    const { css } = styleServer.extractCritical(html)
    expect(css).toContain(`.${id}{`)
    expect(css).toContain(':root')
  })
})
