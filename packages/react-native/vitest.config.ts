import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vitest/config'

const standIn = fileURLToPath(new URL('./vitest.react-native.ts', import.meta.url))
const engine = fileURLToPath(new URL('./src/platform/engine.ts', import.meta.url))
const styled = fileURLToPath(new URL('./src/platform/styled.ts', import.meta.url))
const overrides = fileURLToPath(new URL('./src/platform/overrides.ts', import.meta.url))
const svg = fileURLToPath(new URL('./src/testing/svg.tsx', import.meta.url))

// The platform and the web engine as the build resolves them: `react-native` is the stand-in of
// `vitest.react-native.ts`, and the two engine packages the shared sources of `@gild-ui/react` import
// are the modules of `src/platform`, and so is `#overrides`, the one module of the shared sources that
// has a form for each platform (see `tsdown.config.ts`). The vector drawing library is
// `src/testing/svg.tsx`, whose elements record the props they were given.
const platform: Plugin = {
  name: 'platform',
  enforce: 'pre',
  resolveId(source) {
    if (source === 'react-native') return standIn
    if (source === '@umber-style/react') return engine
    if (source === '@umber-style/styled') return styled
    if (source === '#overrides') return overrides
    if (source === 'react-native-svg') return svg
    return null
  },
}

export default defineConfig({
  plugins: [platform],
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
      exclude: ['**/*.d.ts'],
      thresholds: { 100: true },
    },
  },
})
