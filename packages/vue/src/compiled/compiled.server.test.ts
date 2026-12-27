// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { resetForTests } from '@umber-style/vue/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, extractPageStyles, styleCache } from '../engine'
import { styled } from '../styled'
import { must } from '../testing/css'
import { compiled } from '.'

const Badge = styled('span')({ color: 'rgb(1, 2, 3)' })

// With `compiled()`, `styleCache` is the cache the engine made, which `extractPageStyles` is given.
describe('a server render with compiled()', () => {
  it('has the styles of the page in extractPageStyles(styleCache)', async () => {
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [compiled()] })
    const html = await renderToString(createSSRApp({ render: () => h(Badge, () => 'hello') }))
    const [, name] = must(/class="(gild-[a-z0-9]+)"/.exec(html))
    expect(extractPageStyles(styleCache, html).css).toContain(`.${name}{color:rgb(1, 2, 3);}`)
  })
})
