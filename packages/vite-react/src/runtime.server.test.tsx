import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import { describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { CacheProvider, configure, styleCache } from '@gild-ui/react/engine'
import { styleServer } from '@gild-ui/react/server'
import { styled } from '@gild-ui/react/styled'
import { compiled } from './runtime'

const Badge = styled('span')({ color: 'rgb(1, 2, 3)' })

// A page rendered under `<CacheProvider value={styleCache}>`, as the apps of the command line render it:
// with `compiled()`, `styleCache` is the cache the engine made, which the extraction reads.
describe('a server render with compiled()', () => {
  it('has the styles of the page under <CacheProvider value={styleCache}>', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [compiled()] })
    const html = renderToString(
      <CacheProvider value={styleCache}>
        <Badge>hello</Badge>
      </CacheProvider>
    )
    const [, name] = /class="(gild-[a-z0-9]+)"/.exec(html) ?? []
    expect(styleServer.extractCritical(html).css).toContain(`.${name}{color:rgb(1, 2, 3);}`)
  })
})
