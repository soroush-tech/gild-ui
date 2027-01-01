import node from '@astrojs/node'
import vue from '@astrojs/vue'
import { msw } from 'msw/vite'
import { defineConfig } from 'astro/config'

// Configures the engine once for the whole program (src/theme/setup.ts): in the browser before the
// islands hydrate, and on the server before a page is rendered.
function setupEngine() {
  const run = "import { setup } from '/src/theme/setup.ts'; setup()"
  return {
    name: 'setup-engine',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('before-hydration', run)
        injectScript('page-ssr', run)
      },
    },
  }
}

// The settings of the app: https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // SSR: every page is rendered on the server, on each request, by the Node server the build
  // writes: npm start.
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  // Each Vue app of a page gets the app's plugins: src/vueApp.ts.
  integrations: [setupEngine(), vue({ appEntrypoint: '/src/vueApp' })],
  // msw's plugin serves the mock API's worker, in development and in the build.
  vite: { plugins: [msw({ mode: 'worker-only' })] },
})
