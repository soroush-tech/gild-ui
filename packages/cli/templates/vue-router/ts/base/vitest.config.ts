import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// The tests mount components in jsdom, with no router: a page is a component like any other.
export default defineConfig({
  plugins: [vue()],
  // @if msw
  // The mock API answers the tests' requests, from Node, as it answers the app's in the browser.
  test: { environment: 'jsdom', setupFiles: ['./src/mocks/setupTests.ts'] },
  // @else
  test: { environment: 'jsdom' },
  // @endif
})
