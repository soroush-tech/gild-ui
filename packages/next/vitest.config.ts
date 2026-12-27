import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    globalSetup: ['./vitest.global.ts'],
    // The engine imports `next/navigation`, which Node's own loader cannot resolve with no file
    // extension and a bundler can: Vite loads the engine, as Next does.
    server: { deps: { inline: [/@umber-style/] } },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      thresholds: { 100: true },
    },
  },
})
