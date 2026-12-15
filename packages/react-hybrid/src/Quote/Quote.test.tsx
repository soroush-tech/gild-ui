import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Quote } from '.'

const { tight } = StyleSheet.create({ tight: { padding: 4 } })

/** The rules the web's engine wrote, as text: jsdom computes no logical border. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

describe('Quote', () => {
  it('is a View with a 2px primary border on the side its text starts', () => {
    renderThemed(<Quote data-testid="quote">Quoted</Quote>)
    expect(platform.hostName('quote')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.textOf('quote')).toBe('Quoted')
    const color = darkTheme.border.primary.toLowerCase()
    expect(
      platform.select<unknown>({
        web: /border-inline-start-width:\s*2px;\s*border-inline-start-style:\s*solid/.test(
          webRules()
        ),
        native: platform.painted('quote'),
      })
    ).toEqual(
      platform.select<unknown>({
        web: true,
        native: expect.objectContaining({
          borderStartWidth: 2,
          borderStartColor: color,
          borderStyle: 'solid',
        }),
      })
    )
  })

  it("reads View's style props against the theme", () => {
    renderThemed(<Quote data-testid="quote" p={2} borderRadius="md" />)
    expect(platform.painted('quote')).toMatchObject({ padding: 16, borderRadius: 8 })
  })

  it('takes `style` after its own styles, and the looks of `theme.components.Quote`', () => {
    const theme = {
      ...darkTheme,
      components: { Quote: { styleOverrides: { root: { opacity: 0.5 } } } },
    }
    renderThemed(<Quote data-testid="quote" p={1} style={tight} />, theme)
    expect(platform.painted('quote')).toMatchObject({ padding: 4, opacity: 0.5 })
  })

  it('passes `aria-*` and `role` on', () => {
    renderThemed(<Quote data-testid="quote" role="note" aria-label="Quote" />)
    expect(platform.hostProps('quote')).toMatchObject({ role: 'note', 'aria-label': 'Quote' })
  })
})
