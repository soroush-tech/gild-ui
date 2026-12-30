// @vitest-environment node
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { ThemeProvider } from '../ThemeProvider'
import { View } from '../View'
import { configure } from '.'

// A classic server render of the web: the engine writes the style elements of the classes into the HTML
// unless `configure` turns them off. A phone is not served, and takes the option and ignores it.
const render = () =>
  platform.renderToString(
    <ThemeProvider theme={darkTheme}>
      <View p={2}>hello</View>
    </ThemeProvider>
  )

describe('hasServerStyleElements', () => {
  it('lets a server render of the web write the style elements of its classes by default', () => {
    resetForTests()
    configure({ serverTheme: darkTheme })
    expect(render().includes('<style')).toBe(platform.select({ web: true, native: false }))
  })

  it('writes none when it is false, on the web; a phone takes it and ignores it', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, hasServerStyleElements: false })
    const html = render()
    expect(html).not.toContain('<style')
    expect(html).toContain('hello')
  })
})
