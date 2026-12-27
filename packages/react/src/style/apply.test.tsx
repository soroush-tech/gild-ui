import { render, screen } from '@testing-library/react'
import * as engine from '@umber-style/react'
import { describe, expect, it } from 'vitest'
import * as root from '../index'
import * as cssEntry from '../entries/css'
import { StyleSheet, apply, at, useStyle } from '@gild-ui/react-core/styleEngine'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { getStyleRulesFor } from '../utils/test/getStyleRulesFor'

const styles = StyleSheet.create({ hero: { objectFit: 'cover', opacity: 0.75 } })
const sheet = StyleSheet.create((theme) => ({
  card: { display: 'grid', ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) },
}))

describe('apply and at', () => {
  it('are the engine functions, on the root and on the css entry', () => {
    expect(root.apply).toBe(engine.apply)
    expect(root.at).toBe(engine.at)
    expect(cssEntry.apply).toBe(engine.apply)
    expect(cssEntry.at).toBe(engine.at)
  })

  it('apply puts an entry on a plain element: its class, and the rule of the class', () => {
    render(<img alt="" data-testid="hero" {...apply(styles.hero)} />)
    const hero = screen.getByTestId('hero')
    expect(hero.className).toMatch(/^gild-/)
    const [rule] = getStyleRulesFor(hero)
    expect(rule.style.objectFit).toBe('cover')
    expect(rule.style.opacity).toBe('0.75')
  })

  it('at writes a key of a breakpoint as the media rule of the class', () => {
    function Card() {
      return <div data-testid="card" {...apply(useStyle(sheet).card)} />
    }
    render(
      <ThemeProvider theme={darkTheme}>
        <Card />
      </ThemeProvider>
    )
    const media = getStyleRulesFor(screen.getByTestId('card')).flatMap((rule) =>
      rule.parentRule instanceof CSSMediaRule
        ? [{ query: rule.parentRule.conditionText, columnGap: rule.style.columnGap }]
        : []
    )
    expect(media).toEqual([{ query: '(width >= 840px)', columnGap: '20px' }])
  })
})
