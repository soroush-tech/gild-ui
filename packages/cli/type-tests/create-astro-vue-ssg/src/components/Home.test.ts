// The engine is configured first, as the app does it, before any module that styles.
import '../theme/setup'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { installPlugins } from '../theme/plugins'
import Home from './Home.vue'

/** The home page, which renders inside the providers, with the plugins the app gives it. */
const mountPage = () => mount(Home, { global: { plugins: [{ install: installPlugins }] } })

describe('the home page', () => {
  enableAutoUnmount(afterEach)

  it('shows the app title', () => {
    expect(mountPage().get('h2').text()).toBe('My App')
  })
})
