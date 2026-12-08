// @vitest-environment node
// A chip rendered by `renderToString`: the attribute the body takes by its DOM name is written as the
// HTML attribute, as the web's server writes it.
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { Chip } from './Chip'

describe('Chip on a server', () => {
  it('writes the focus of a chip that only deletes as tabindex', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(ThemeProvider, { theme: darkTheme }, () =>
            h(Chip, { label: 'Tag', onDelete: () => {}, deleteLabel: 'Remove' })
          ),
      })
    )
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('tabindex="-1"')
    expect(html).not.toContain('tabIndex')
  })
})
