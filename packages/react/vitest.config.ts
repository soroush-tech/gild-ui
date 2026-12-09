import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import storybookTest from '@storybook/addon-vitest/vitest-plugin'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.d.ts', '**/*.stories.*', '**/__mocks__/**'],
      thresholds: { 100: true },
    },
    projects: [
      {
        test: {
          name: 'unit',
          globals: true,
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
          globalSetup: ['./vitest.global.ts'],
          include: ['src/**/*.{test,spec}.{ts,tsx}'],
          exclude: [
            '**/*.browser.test.*',
            '**/*.react-server.test.*',
            '**/node_modules/**',
            '**/dist/**',
          ],
        },
      },
      {
        // What a server component sees: the engine's `react-server` build, where `react` is its
        // server build too. It is inlined, or Node resolves it without the condition.
        resolve: { conditions: ['react-server'] },
        ssr: { resolve: { conditions: ['react-server'], externalConditions: ['react-server'] } },
        test: {
          name: 'server',
          globals: true,
          environment: 'node',
          include: ['src/**/*.react-server.test.{ts,tsx}'],
          server: { deps: { inline: [/react/, /umber-style/] } },
          // Each test imports React and the engine afresh, inlined: fast alone, slow under the
          // load of the whole suite, like the other import tests (30 s there too).
          testTimeout: 30_000,
        },
      },
      {
        // Real-browser tier: specs that need a layout engine jsdom can't provide
        // (Modal scroll-lock metrics). Only *.browser.test.* files run here. The server renderer a
        // test renders the HTML of a page with is bundled up front: found in the middle of a run, it
        // would reload the browser under the other files.
        optimizeDeps: { include: ['react-dom/server'] },
        test: {
          name: 'browser',
          globals: true,
          setupFiles: ['./vitest.setup.ts', './vitest.browser.setup.ts'],
          include: ['src/**/*.browser.test.{ts,tsx}'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            // Vitest's default API port (63315) can land in a Windows
            // Hyper-V excluded port range, failing with listen EACCES.
            api: { port: 51315 },
          },
        },
      },
      {
        // Story tier: every story's play function and a11y check, run against the
        // package's own Storybook in its default theme (`darkTheme`). The site's Storybook runs
        // these same stories in the brand themes from its own vitest project.
        plugins: [storybookTest({ configDir: resolve(__dirname, '.storybook') })],
        test: {
          name: 'storybook',
          setupFiles: ['./.storybook/vitest.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            // See the `browser` project: avoid the Windows excluded port range.
            api: { port: 51318 },
          },
        },
      },
      {
        // The story tier again, in `lightTheme` (the toolbar's other theme).
        plugins: [storybookTest({ configDir: resolve(__dirname, '.storybook') })],
        test: {
          name: 'storybook-light',
          setupFiles: ['./.storybook/vitest.light.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            // A port of its own beside the dark pass's, outside the Windows excluded range too.
            api: { port: 51319 },
          },
        },
      },
    ],
  },
})
