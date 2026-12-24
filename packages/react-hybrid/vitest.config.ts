import { readdirSync } from 'node:fs'
import { sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vitest/config'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The platform as React Native's bundler resolves it: `react-native` is the stand-in of
// `@gild-ui/react-native`'s tests (host components that record their props), the engine's hybrid entry is
// its file under the `react-native` condition (the binding for phones, and a `ThemeScript` that renders
// nothing), its animated entry, which loads the animation library, is a driver of the tests, and the
// vector drawing library is a stand-in that records the props of each drawing. The hybrid entry of the
// motion package and its layout subpath are their files for phones too, and the animation library and
// its worklets, which its hooks run on, are `@gild-ui/react-native`'s stand-in of them.
const standIn = here('../react-native/vitest.react-native.ts')
const animatedStandIn = here('./test/animated.ts')
const svgStandIn = here('./test/svg.tsx')
const reanimatedStandIn = here('../react-native/vitest.reanimated.ts')
const phone: Plugin = {
  name: 'phone',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (source === 'react-native') return standIn
    if (source === 'react-native-svg') return svgStandIn
    if (source === 'umber-style/react-native/animated') return animatedStandIn
    if (source === 'react-native-reanimated' || source === 'react-native-worklets') {
      return reanimatedStandIn
    }
    if (source === '@umber-style/motion/react-hybrid') {
      const web = await this.resolve(source, importer, { ...options, skipSelf: true })
      return web?.id.replace(/react-hybrid(\.[cm]?js)$/, 'react-hybrid-native$1') ?? null
    }
    if (source === '@umber-style/motion/react-hybrid/layout') {
      const web = await this.resolve(source, importer, { ...options, skipSelf: true })
      return web?.id.replace(/react-hybrid-layout(\.[cm]?js)$/, 'react-native-layout$1') ?? null
    }
    if (source === 'umber-style/react-hybrid') {
      const binding = await this.resolve('umber-style/react-native', importer, {
        ...options,
        skipSelf: true,
      })
      return binding?.id.replace(/react-native(\.[cm]?js)$/, 'react-hybrid-native$1') ?? null
    }
    return null
  },
}

// The `.native` files and their web twins: a run never loads the other platform's file of a pair.
const natives = (readdirSync(here('src'), { recursive: true }) as string[])
  .map((path) => `src/${path.split(sep).join('/')}`)
  .filter((path) => /\.native\.tsx?$/.test(path))
const webTwins = natives.map((path) => path.replace(/\.native(\.tsx?)$/, '$1'))

// Every test of `src` runs twice, in jsdom: `vitest run` on the web binding, `vitest run --mode native`
// on the phone's, where a `.native` file wins over its web twin, as a phone's bundler picks it. Each run
// covers the files it loads at 100%, with a report of its own (`coverage/web`, `coverage/native`).
export default defineConfig(({ mode }) => {
  const isNative = mode === 'native'
  return {
    plugins: isNative ? [phone] : [],
    // The aliases are the `paths` of tsconfig.json, read by Vite (the `imports` skill).
    resolve: {
      tsconfigPaths: true,
      ...(isNative && {
        extensions: ['.native.tsx', '.native.ts', '.tsx', '.ts', '.mjs', '.js', '.jsx', '.json'],
      }),
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: [isNative ? './vitest.setup.native.ts' : './vitest.setup.ts'],
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
      // The bindings import `react-native`, which only the plugin above can answer.
      server: { deps: { inline: isNative ? [/umber-style/] : [] } },
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        include: ['src/**/*.{ts,tsx}'],
        exclude: [...(isNative ? webTwins : natives), '**/*.d.ts', '**/*.stories.tsx'],
        thresholds: { 100: true },
        reportsDirectory: isNative ? 'coverage/native' : 'coverage/web',
      },
    },
  }
})
