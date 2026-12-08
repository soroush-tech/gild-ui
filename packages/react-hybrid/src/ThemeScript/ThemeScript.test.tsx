import { platform } from '../../test/platform'
import { ThemeScript } from '.'

describe('ThemeScript', () => {
  it('is the script of the stored theme on the web, with its nonce, and nothing on a phone', () => {
    const markup = platform.renderToString(
      <ThemeScript names={['light', 'dark']} defaultTheme="system" nonce="abc" />
    )
    if (platform.platform === 'web') {
      expect(markup).toMatch(/^<script nonce="abc">/)
      expect(markup).toContain('data-theme')
      expect(markup).toContain('umber-theme')
    } else {
      expect(markup).toBe('')
    }
  })
})
