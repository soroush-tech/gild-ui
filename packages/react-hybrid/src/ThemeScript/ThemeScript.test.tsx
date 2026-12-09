import { themeScript } from 'umber-style'
import { platform } from '../../test/platform'
import { ThemeScript } from '.'

describe('ThemeScript', () => {
  it("is the engine's script of the stored theme on the web, with its nonce, and nothing on a phone", () => {
    const options = { names: ['light', 'dark'], defaultTheme: 'system' }
    const markup = platform.renderToString(<ThemeScript {...options} nonce="abc" />)
    if (platform.platform === 'web') {
      expect(markup).toBe(`<script nonce="abc">${themeScript(options)}</script>`)
      expect(markup).toContain('data-theme')
      expect(markup).toContain('umber-theme')
    } else {
      expect(markup).toBe('')
    }
  })
})
