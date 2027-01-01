import { platform } from '#root/test/platform'
import { themeAttributes, ThemeScript, themeScript } from '.'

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

  it('gives the text of the script on both platforms, for the index.html of a page rendered only in the browser', () => {
    const text = themeScript({
      names: ['light', 'dark'],
      defaultTheme: 'light',
      storageKey: 'scheme',
    })
    expect(text).toContain('"scheme"')
    expect(text).toContain('data-theme')
  })

  it('gives the attributes of <html> on both platforms: the default, with no theme cookies to read', () => {
    expect(themeAttributes({ names: ['light', 'dark'], defaultTheme: 'dark' })).toEqual({
      'data-theme': 'dark',
    })
    expect(themeAttributes({ names: ['light', 'dark'], defaultTheme: 'system' })).toEqual({})
  })
})
