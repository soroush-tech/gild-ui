// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import { beforeAll, describe, expect, it } from 'vitest'
import { configure } from './engine/configure'
import { ThemeProvider } from './theme/ThemeProvider'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { createTheme } from '@gild-ui/core/theme'
import { styled } from '@gild-ui/react-core/style/styled'

const brand = createTheme(darkTheme, { palette: { primary: { main: '#0a7a5a' } } })
beforeAll(() => {
  resetForTests()
  configure({ serverTheme: brand })
})

const Badge = styled('span')(({ theme }) => ({
  color: theme.palette.primary.main,
  padding: theme.space[2],
}))

describe('an app with the theme package and no components, on the server', () => {
  it('renders a themed, styled element with the theme variables and the gild class prefix', () => {
    const html = renderToString(
      <ThemeProvider theme={brand}>
        <Badge>hello</Badge>
      </ThemeProvider>
    )
    expect(html).toMatch(/<span class="gild-[a-z0-9]+">hello<\/span>/)
    expect(html).toContain('--gild-')
    expect(html).toContain('#0a7a5a')
  })
})
