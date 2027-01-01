import { defineConfig } from 'tsdown'

// Two entries: `gild()`, the plugins of the config of Vite, and `/runtime`, `compiled` and `leaveOut`
// re-exported as they are from the engine's compiler for React, which stays external with Vite.
export default defineConfig({
  entry: { index: 'src/index.ts', runtime: 'src/runtime.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
})
