import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vitest/config'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The platform as the build for phones resolves it (`tsdown.config.ts`): `react-native` is the
// stand-in of `@gild-ui/react-native`'s tests (host components that record their props), and the two
// engine packages the sources import are the modules of `src/platform`.
const phone: Plugin = {
  name: 'phone',
  enforce: 'pre',
  resolveId(source) {
    if (source === 'react-native') return here('../react-native/vitest.react-native.ts')
    if (source === '@umber-style/react') return here('src/platform/engine.native.ts')
    if (source === '@umber-style/styled') return here('src/platform/styled.native.ts')
    return null
  },
}

// The tests run twice, in jsdom: `vitest run` on the web binding, every test but those of
// `src/platform`; `vitest run --mode native` on the phone's, the tests of `src/platform`, the modules
// the build for phones puts in place of the engine. Each run covers the files it loads at 100%, with a
// report of its own (`coverage/web`, `coverage/native`), which `scripts/merge-lcov.mjs` joins.
export default defineConfig(({ mode }) => {
  const isNative = mode === 'native'
  return {
    plugins: isNative ? [phone] : [],
    // The aliases are the `paths` of tsconfig.json, read by Vite (the `imports` skill).
    resolve: { tsconfigPaths: true },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: [isNative ? './vitest.setup.native.ts' : './vitest.setup.ts'],
      include: isNative ? ['src/platform/**/*.test.{ts,tsx}'] : ['src/**/*.test.{ts,tsx}'],
      exclude: isNative ? [] : ['src/platform/**', '**/node_modules/**'],
      // The binding for phones imports `react-native`, which only the plugin above can answer.
      server: { deps: { inline: isNative ? [/@umber-style\/react-native/] : [] } },
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        include: isNative ? ['src/platform/**/*.ts'] : ['src/**/*.{ts,tsx}'],
        exclude: [...(isNative ? [] : ['src/platform/**']), '**/*.d.ts', '**/*.test.*'],
        thresholds: { 100: true },
        reportsDirectory: isNative ? 'coverage/native' : 'coverage/web',
      },
    },
  }
})
