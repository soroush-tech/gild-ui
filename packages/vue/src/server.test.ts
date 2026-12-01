// @vitest-environment node
// The six components rendered by `renderToString` of `vue/server-renderer`: the markup, and the CSS that
// the markup uses, in the cache of the engine (`styleCache.extract()` and `extractPageStyles` read it).
import { createSSRApp, h, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { baseTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'
import { Button } from './Button'
import { Flex } from './Flex'
import { Modal } from './Modal'
import { TextInput } from './TextInput'
import { Typography } from './Typography'
import { View } from './View'
import { extractPageStyles, styleCache } from './engine'

const render = (content: () => VNodeChild) =>
  renderToString(createSSRApp({ render: () => h(ThemeProvider, { theme: baseTheme }, content) }))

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
    expect(html).toContain('<h2 id="type" class="soroush-Typography-')
    expect(html).toContain('<button id="button" class="soroush-Button-')
    expect(html).toContain('<input')
    expect(html).toContain('placeholder="p"')
    expect(html).toContain('role="presentation"')
    expect(html).toContain('<p>modal</p>')
    expect(html).toContain('>view</div>')
    expect(html).toContain('>flex</div>')

    const { css } = styleCache.extract()
    expect(css).toContain('margin:var(--soroush-space-2)')
    expect(css).toContain('display:flex')
    expect(css).toContain('background-color:var(--soroush-palette-primary-main)')
    expect(css).toContain('position:fixed')
    expect(css).toContain('--soroush-space-2:')
  })

  it('has the CSS of the page, from the classes of its markup', async () => {
    const html = await render(() => h(Button, {}, () => 'Go'))
    const { tag } = extractPageStyles(styleCache, html)
    expect(tag).toContain('<style')
    expect(tag).toContain('soroush-Button-')
    expect(tag).not.toContain('soroush-TextInput-')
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
