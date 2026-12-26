// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { Button } from '../Button'
import { CacheProvider } from '../theme/CacheProvider'
import { Direction } from '../entries/Direction'
import { configure, dir, rtl } from '../engine'
import styleCache from '../engine/styleCache'
import { styleServer } from '../server'
import { styled } from '@gild-ui/react-core/style/styled'

// An app opts in with `configure({ serverTheme, plugins: [rtl()] })`: every class then holds both
// directions, and the browser picks by the `dir` attribute of the nearest element that has one.
const Item = styled('li')({ marginLeft: 8, marginTop: dir({ ltr: 2, rtl: 4 }), color: 'teal' })

const page = (element: React.ReactElement) => {
  const html = renderToString(<CacheProvider value={styleCache}>{element}</CacheProvider>)
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = styleServer
  return { html, css: constructStyleTagsFromChunks(extractCriticalToChunks(html)) }
}

describe('configure with rtl()', () => {
  beforeAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [rtl()] })
  })

  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('writes both directions of a styled component in its one class', () => {
    const { html, css } = page(<Item>One</Item>)
    const name = /class="(gild-[^" ]+)"/.exec(html)![1]
    // `:where()` keeps each rule as strong as the class alone.
    expect(css).toContain(`.${name}:where(:dir(ltr)){margin-left:8px;margin-top:2px;}`)
    expect(css).toContain(`.${name}:where(:dir(rtl)){margin-right:8px;margin-top:4px;}`)
    expect(css).toContain('@supports not selector(:dir(ltr))')
  })

  it('mirrors a component of the library: the one class of a Button has both directions', () => {
    const { css } = page(<Button>Save</Button>)
    expect(css).toContain(':dir(rtl)')
  })

  it('renders Direction as a wrapper with the dir attribute, in the same class as the page', () => {
    const { html } = page(
      <Direction dir="ltr">
        <Item>Two</Item>
      </Direction>
    )
    expect(html).toMatch(
      /^<div dir="ltr" class="gild-[^"]+"><li class="gild-[^"]+">Two<\/li><\/div>$/
    )
  })
})
