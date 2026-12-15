import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import storybookTest from '@storybook/addon-vitest/vitest-plugin'

const __dirname = dirname(fileURLToPath(import.meta.url))

// The story tier of the web build: every story's play function and a11y check, run in Chromium
// against the package's own Storybook, in `darkTheme` and again in `lightTheme`, as `@gild-ui/react`'s
// are. A config of its own, apart from `vitest.config.ts`: `pnpm test` (and the pre-commit hook) runs
// the two platform runs alone, and `pnpm test:storybook` this one.
const storyProject = (name: string, setupFile: string, port: number) => ({
  plugins: [storybookTest({ configDir: resolve(__dirname, '.storybook') })],
  test: {
    name,
    setupFiles: [setupFile],
    // Vitest's default API port (63315) can land in a Windows Hyper-V excluded port range, failing
    // with listen EACCES; these are beside, and apart from, those of `@gild-ui/react` and `@gild-ui/vue`.
    api: { port },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' as const }],
    },
  },
})

export default defineConfig({
  test: {
    projects: [
      storyProject('storybook', './.storybook/vitest.setup.ts', 51338),
      storyProject('storybook-light', './.storybook/vitest.light.setup.ts', 51339),
    ],
  },
})
