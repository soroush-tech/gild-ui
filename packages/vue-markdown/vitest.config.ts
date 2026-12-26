import { defineConfig } from 'vitest/config'

export default defineConfig({
  // The aliases are the `paths` of tsconfig.json, read by Vite (the `imports` skill).
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/*.test.ts', '**/*.spec.ts', 'src/testing/**'],
      thresholds: { 100: true },
    },
  },
})
