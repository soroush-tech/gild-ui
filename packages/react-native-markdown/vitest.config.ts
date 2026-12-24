import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vitest/config'

const here = (file: string) => fileURLToPath(new URL(file, import.meta.url))
const standIn = here('./vitest.react-native.ts')
const engine = here('../react-native/src/platform/engine.ts')
const styled = here('../react-native/src/platform/styled.ts')
const overrides = here('../react-native/src/platform/overrides.ts')

// The platform as `@gild-ui/react-native` resolves it for its own tests: `react-native` is the
// stand-in of `vitest.react-native.ts`, and the two engine packages and `#overrides`, which the shared
// sources of `@gild-ui/react` that package compiles in name, are the modules of its `src/platform`. The
// tests read that package from its source, so they resolve what it does.
const platform: Plugin = {
  name: 'platform',
  enforce: 'pre',
  resolveId(source) {
    if (source === 'react-native') return standIn
    if (source === '@umber-style/react') return engine
    if (source === '@umber-style/styled') return styled
    if (source === '#overrides') return overrides
    return null
  },
}

export default defineConfig({
  plugins: [platform],
  // The aliases are the `paths` of tsconfig.json, read by Vite (the `imports` skill).
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // The binding imports `react-native`, which only the plugin above can answer.
    server: { deps: { inline: [/@umber-style\/react-native/] } },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.d.ts', 'src/testing/**'],
      thresholds: { 100: true },
    },
  },
})
