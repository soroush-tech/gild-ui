import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vitest/config'

const standIn = fileURLToPath(new URL('./vitest.react-native.ts', import.meta.url))
const engine = fileURLToPath(
  new URL('../react-core/src/platform/engine.native.ts', import.meta.url)
)
const styled = fileURLToPath(
  new URL('../react-core/src/platform/styled.native.ts', import.meta.url)
)
const overrides = fileURLToPath(new URL('./src/platform/overrides.ts', import.meta.url))
const bridge = fileURLToPath(new URL('./src/bridge.ts', import.meta.url))
const svg = fileURLToPath(new URL('./src/testing/svg.tsx', import.meta.url))
const reanimated = fileURLToPath(new URL('./vitest.reanimated.ts', import.meta.url))

// The platform and the web engine as the build resolves them: `react-native` is the stand-in of
// `vitest.react-native.ts`, the two engine packages the sources of `@gild-ui/react-core` import are
// the modules of its `src/platform`, as its build for phones resolves them, and `#overrides` and
// `#bridge`, the two modules of those sources that have a form for each platform (see `tsdown.config.ts`). The vector drawing library is
// `src/testing/svg.tsx`, whose elements record the props they were given. The animation library and
// its worklets, which the motion hooks of `/motion` run on, are `vitest.reanimated.ts`.
const platform: Plugin = {
  name: 'platform',
  enforce: 'pre',
  resolveId(source) {
    if (source === 'react-native') return standIn
    if (source === '@umber-style/react') return engine
    if (source === '@umber-style/styled') return styled
    if (source === '#overrides') return overrides
    if (source === '#bridge') return bridge
    if (source === 'react-native-svg') return svg
    if (source === 'react-native-reanimated' || source === 'react-native-worklets')
      return reanimated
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
    // The binding and the motion hooks of a phone import `react-native` and the animation library,
    // which only the plugin above can answer.
    server: { deps: { inline: [/@umber-style\/react-native/, /@umber-style\/motion/] } },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.d.ts'],
      thresholds: { 100: true },
    },
  },
})
