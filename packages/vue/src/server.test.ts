// @vitest-environment node
// The six components rendered by `renderToString` of `vue/server-renderer`: the markup, and the CSS that
// the markup uses, in the cache of the engine (`getStyleCache().extract()` and `extractPageStyles` read it).
import { createSSRApp, h, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'
import { Button } from './Button'
import { Flex } from './Flex'
import { Modal } from './Modal'
import { TextInput } from './TextInput'
import { Typography } from './Typography'
import { View } from './View'
import { extractPageStyles, getStyleCache } from './engine'

const render = (content: () => VNodeChild) =>
  renderToString(createSSRApp({ render: () => h(ThemeProvider, { theme: darkTheme }, content) }))

describe('server rendering', () => {
  it('has no document', () => {
    expect(typeof document).toBe('undefined')
  })

  it('renders the six components with the classes of their styles', async () => {
    const html = await render(() => [
      h(View, { m: 2, id: 'view' }, () => 'view'),
      h(Flex, { gap: 1, id: 'flex' }, () => 'flex'),
      h(Typography, { variant: 'h2', id: 'type' }, () => 'type'),
      h(Button, { id: 'button' }, { default: () => 'button', startIcon: () => 'icon' }),
      h(TextInput, { id: 'input', placeholder: 'p' }),
      h(Modal, { isOpen: true, shouldUsePortal: false }, () => h('p', 'modal')),
    ])
    expect(html).toContain('<h2 id="type" class="gild-Typography-')
    expect(html).toContain('<button id="button" class="gild-Button-')
    expect(html).toContain('<input')
    expect(html).toContain('placeholder="p"')
    expect(html).toContain('role="presentation"')
    expect(html).toContain('<p>modal</p>')
    expect(html).toContain('>view</div>')
    expect(html).toContain('>flex</div>')

    const { css } = getStyleCache().extract()
    expect(css).toContain('margin:var(--gild-space-2)')
    expect(css).toContain('display:flex')
    expect(css).toContain('background-color:var(--gild-palette-primary-main)')
    expect(css).toContain('position:fixed')
    expect(css).toContain('--gild-space-2:')
  })

  it('has the CSS of the page, from the classes of its markup', async () => {
    const html = await render(() => h(Button, {}, () => 'Go'))
    const { tag } = extractPageStyles(getStyleCache(), html)
    expect(tag).toContain('<style')
    expect(tag).toContain('gild-Button-')
    expect(tag).not.toContain('gild-TextInput-')
  })

  it('gives each page its own root theme, by the context it was rendered with', async () => {
    // Two pages rendered one after the other, each with a root theme of its own.
    const page = async (theme: typeof darkTheme) => {
      const context = {}
      const app = createSSRApp({
        render: () => h(ThemeProvider, { theme }, () => h(Button, {}, () => 'Go')),
      })
      return { html: await renderToString(app, context), context }
    }
    const light = await page(lightTheme)
    const dark = await page(darkTheme)
    // The page's CSS holds the variables its markup uses: the button's ground, primary.main.
    const ground = (theme: typeof darkTheme) =>
      `--gild-palette-primary-main:${String(theme.palette.primary.main).toLowerCase()};`
    const cssOf = ({ html, context }: Awaited<ReturnType<typeof page>>) =>
      extractPageStyles(getStyleCache(), html, { context }).css.toLowerCase()
    expect(ground(lightTheme)).not.toBe(ground(darkTheme))
    expect(cssOf(light)).toContain(ground(lightTheme))
    expect(cssOf(light)).not.toContain(ground(darkTheme))
    expect(cssOf(dark)).toContain(ground(darkTheme))
    // Without its context the first page gets the root theme declared last: the second page's.
    expect(extractPageStyles(getStyleCache(), light.html).css.toLowerCase()).toContain(
      ground(darkTheme)
    )
  })

  it('renders a modal that portals to the body as nothing, as it cannot know the body', async () => {
    const html = await render(() => h(Modal, { isOpen: true }, () => h('p', 'modal')))
    expect(html).not.toContain('modal')
  })

  it('renders a closed modal as nothing', async () => {
    expect(await render(() => h(Modal, { isOpen: false }, () => 'x'))).not.toContain('x')
  })

  it('renders a loading button with its indicator', async () => {
    const html = await render(() => h(Button, { loading: true }, () => 'Go'))
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('disabled')
  })
})
