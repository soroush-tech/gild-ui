import { defineConfig } from 'tsdown'

// Two entries. The root, the module, which Nuxt runs while it builds the app; the engine's module, which it
// installs after this one, stays external. `cookie`, `themeCookie` re-exported as it is from the engine.
export default defineConfig({
  entry: { index: 'src/index.ts', cookie: 'src/cookie.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  outputOptions: { exports: 'named' },
})
