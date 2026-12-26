// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { StyleSheet, apply, at, useStyle } from '@gild-ui/react-core/styleEngine'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { styleServer } from '../server'

const styles = StyleSheet.create({ hero: { objectFit: 'cover' } })
const sheet = StyleSheet.create((theme) => ({
  card: { ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) },
}))

function Page() {
  return (
    <>
      <img alt="" {...apply(styles.hero)} />
      <div {...apply(useStyle(sheet).card)} />
    </>
  )
}

describe('apply and at in a server render', () => {
  it('renders the class of a plain element, and the page has its rules', () => {
    const html = renderToString(
      <ThemeProvider theme={darkTheme}>
        <Page />
      </ThemeProvider>
    )
    expect(html).toMatch(/<img alt="" class="gild-[\w-]+"\/>/)
    const { css } = styleServer.extractCritical(html)
    expect(css).toMatch(/\.gild-[\w-]+\{object-fit:cover;\}/)
    expect(css).toMatch(/@media \(width >= 840px\)\{\.gild-[\w-]+\{column-gap:20px;\}\}/)
  })
})
