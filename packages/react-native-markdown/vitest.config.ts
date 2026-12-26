import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vitest/config'

const here = (file: string) => fileURLToPath(new URL(file, import.meta.url))
const standIn = here('./vitest.react-native.ts')
const engine = here('../react-core/src/platform/engine.native.ts')
const styled = here('../react-core/src/platform/styled.native.ts')
const overrides = here('../react-native/src/platform/overrides.ts')

// The platform as `@gild-ui/react-native` resolves it for its own tests: `react-native` is the
// stand-in of `vitest.react-native.ts`, the two engine packages the sources of `@gild-ui/react-core`
// name are the modules of its `src/platform` (its build for phones), and `#overrides` is
// `@gild-ui/react-native`'s. The tests read those packages from their sources, so they resolve what
// they do.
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
