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
      include: ['src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/*.test.ts', '**/*.spec.ts', '**/*.stories.ts', 'src/testing/**'],
      thresholds: { 100: true },
    },
    projects: [
      {
        // The aliases are the `paths` of tsconfig.json, read by Vite (the `imports` skill); the story
        // tiers read them through `.storybook/main.ts`.
        resolve: { tsconfigPaths: true },
        test: {
          name: 'unit',
          globals: true,
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.{test,spec}.{ts,tsx}'],
          exclude: ['**/*.browser.test.*', '**/node_modules/**'],
        },
      },
      {
        // Real-browser tier: what jsdom cannot show (the frames a browser paints). Only
        // *.browser.test.* files run here. The server renderer is bundled up front: found in the
        // middle of a run, it would reload the browser.
        optimizeDeps: { include: ['vue/server-renderer'] },
        resolve: { tsconfigPaths: true },
        test: {
          name: 'browser',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.browser.test.ts'],
          api: { port: 51330 },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        // Story tier: every story's play function and a11y check, run against the package's own
        // Storybook in its default theme (`darkTheme`), as `@gild-ui/react`'s are.
        plugins: [storybookTest({ configDir: resolve(__dirname, '.storybook') })],
        test: {
          name: 'storybook',
          setupFiles: ['./.storybook/vitest.setup.ts'],
          // Vitest's default API port (63315) can land in a Windows Hyper-V excluded port range,
          // failing with listen EACCES; these are beside, and apart from, `@gild-ui/react`'s.
          api: { port: 51328 },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        // The story tier again, in `lightTheme` (the toolbar's other theme).
        plugins: [storybookTest({ configDir: resolve(__dirname, '.storybook') })],
        test: {
          name: 'storybook-light',
          setupFiles: ['./.storybook/vitest.light.setup.ts'],
          api: { port: 51329 },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
