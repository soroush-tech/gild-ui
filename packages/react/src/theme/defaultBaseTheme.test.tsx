// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import { beforeAll, describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import { getEngine, useTheme } from '@gild-ui/react-core/styleEngine'
import { styled } from '@gild-ui/react-core/style/styled'
import { darkTheme } from '@gild-ui/shared/theme/themes'

// What a component with no provider above it reads: the `serverTheme` the app gave `configure`,
// with its defaults.
const own = createTheme(darkTheme, { defaults: { size: 'lg' } })
beforeAll(() => {
  resetForTests()
  configure({ serverTheme: own })
})

const Probe = () => {
  const theme = useTheme()
  return <i data-defaults={theme.defaults?.size}>{theme.typography.h3.element}</i>
}
const Card = styled('div', { name: 'Card' })({ padding: 4 })

describe('the base theme of the engine', () => {
  it('is the serverTheme given to configure, so nothing without a provider is empty', () => {
    expect(getEngine().givenTheme).toBe(own)
    const html = renderToString(
      <Card>
        <Probe />
      </Card>
    )
    expect(html).toContain('data-defaults="lg"')
    expect(html).toContain('>h3<')
    expect(html).toMatch(/<div class="gild-[a-z0-9-]+"/)
  })
})
