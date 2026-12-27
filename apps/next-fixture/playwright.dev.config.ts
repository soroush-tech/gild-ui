import { defineConfig, devices } from '@playwright/test'

// The development server (`next dev`): React reports a hydration mismatch only in a development build,
// so this run is where one shows. Its own port, away from the production run's (4311) and `pnpm dev`'s (4211).
const port = 4279

export default defineConfig({
  testDir: './e2e-dev',
  testMatch: '**/*.e2e.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, headless: true },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `next dev --port ${port}`,
    port,
    reuseExistingServer: false,
    timeout: 240_000,
  },
})
