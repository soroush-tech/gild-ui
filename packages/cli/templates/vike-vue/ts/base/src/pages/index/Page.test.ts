// The engine is configured first, as the app does it, before any module that styles.
import '../../theme/setup'
// @if msw
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
// @else
import { enableAutoUnmount, mount } from '@vue/test-utils'
// @endif
// @if msw
import { afterEach, describe, expect, it, vi } from 'vitest'
// @else
import { afterEach, describe, expect, it } from 'vitest'
// @endif
import { h } from 'vue'
import { installPlugins } from '../../theme/plugins'
import Providers from '../../theme/Providers.vue'
import Page from './+Page.vue'

/** The home page, inside the providers and with the plugins the app gives it. */
const mountPage = () =>
  mount(() => h(Providers, null, { default: () => h(Page) }), {
    global: { plugins: [{ install: installPlugins }] },
  })

describe('the home page', () => {
  enableAutoUnmount(afterEach)

  it('shows the app title', () => {
    expect(mountPage().get('h2').text()).toBe('__TITLE_STRING__')
  })

  it('counts each press of its button', async () => {
    const page = mountPage()
    // The page's links are anchors: its one button is the counter's.
    await page.get('button').trigger('click')
    expect(page.text()).toContain('Count: 1')
  })
  // @if msw

  it('shows the greeting the mock API answers', async () => {
    const page = mountPage()
    await vi.waitFor(async () => {
      await flushPromises()
      expect(page.text()).toContain('Hello from the mock API')
    })
  })
  // @endif
})
