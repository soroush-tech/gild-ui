import { defineConfig } from 'tsdown'

// One entry, `StyleRegistry` and its types re-exported from the engine's Next.js package, which stays
// external: its built file carries the engine's own `'use client'`, so a server layout that imports
// this entry renders the registry as a client component (`src/clientBoundary.test.ts`).
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
})
