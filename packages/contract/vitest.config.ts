import { defineConfig } from 'vitest/config'

export default defineConfig({
  // The aliases are the `paths` of each package's tsconfig.json, read by Vite for the sources it
  // reads (the `imports` skill).
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 120_000,
    hookTimeout: 600_000,
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      thresholds: { 100: true },
    },
  },
})
