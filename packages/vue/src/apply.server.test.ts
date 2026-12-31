// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'
import { StyleSheet, apply } from './index'
import { extractPageStyles, getStyleCache } from './engine'
import { must } from './testing/css'

const styles = StyleSheet.create({ hero: { objectFit: 'cover' } })

describe('apply in a server render', () => {
  it('renders the class of a plain element, and the page has its rule', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(ThemeProvider, { theme: darkTheme }, () => h('img', apply(styles.hero))),
      })
    )
    const [, name] = must(/<img class="(gild-[\w-]+)">/.exec(html))
    expect(extractPageStyles(getStyleCache(), html).css).toContain(`.${name}{object-fit:cover;}`)
  })
})
