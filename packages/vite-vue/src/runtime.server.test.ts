import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { resetForTests } from '@umber-style/vue/testing'
import { describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { styled } from '@gild-ui/vue'
import { configure, extractPageStyles, getStyleCache } from '@gild-ui/vue/engine'
import { compiled } from './runtime'

const Badge = styled('span')({ color: 'rgb(1, 2, 3)' })

// With `compiled()`, `getStyleCache()` is the cache the engine made, which `extractPageStyles` is given.
describe('a server render with compiled()', () => {
  it('has the styles of the page in extractPageStyles(getStyleCache())', async () => {
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [compiled()] })
    const html = await renderToString(createSSRApp({ render: () => h(Badge, () => 'hello') }))
    const [, name] = /class="(gild-[a-z0-9]+)"/.exec(html) ?? []
    expect(extractPageStyles(getStyleCache(), html).css).toContain(`.${name}{color:rgb(1, 2, 3);}`)
  })
})
