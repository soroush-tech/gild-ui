// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Portal } from './Portal'

describe('Portal on a server', () => {
  it('renders nothing: the body is not known', async () => {
    const html = await renderToString(
      createSSRApp({ render: () => h('main', [h(Portal, null, () => h('p', 'away'))]) })
    )
    expect(html).not.toContain('away')
  })
})
