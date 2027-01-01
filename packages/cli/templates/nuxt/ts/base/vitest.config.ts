import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// The tests mount components in jsdom, with no Nuxt: a component is a component like any other.
export default defineConfig({
  plugins: [vue()],
  // @if msw
  // The mock API answers the tests' requests, from Node, as it answers the app's in the browser.
  test: { environment: 'jsdom', setupFiles: ['./app/mocks/setupTests.ts'] },
  // @else
  test: { environment: 'jsdom' },
  // @endif
})
