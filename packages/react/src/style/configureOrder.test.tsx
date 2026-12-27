// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import styleCache from '../engine/styleCache'
import { getEngine } from '@gild-ui/react-core/styleEngine'
import { styled } from '@gild-ui/react-core/style/styled'

// The order an app needs: its setup module calls `configure` first, then the components render.
// A component defines its styles when its module is imported and binds nothing, so the order of the
// modules does not matter; the call comes before the first render.
const Box = styled('div')({ color: 'red' })

describe('configure, then render', () => {
  beforeAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('renders with the gild prefix, into the library cache, with text.inherit as a keyword', () => {
    expect(renderToString(<Box />)).toMatch(/class="gild-[a-z0-9]+"/)
    expect(getEngine().cache.sheet).toBe(styleCache.sheet)
    expect(getEngine().cache.inserted).toBe(styleCache.inserted)
    const { text } = getEngine().refs as unknown as { text: Record<string, string> }
    expect(text.inherit).toBe('inherit')
    expect(text.primary).toMatch(/^var\(--gild-text-primary/)
  })

  it('raises the library token modes from the theme: breakpoints are real values', () => {
    expect(getEngine().refs.breakpoints.md).toBe(darkTheme.breakpoints.md)
  })
})
