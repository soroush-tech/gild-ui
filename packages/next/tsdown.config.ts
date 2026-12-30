import { defineConfig } from 'tsdown'

// Three entries, each a re-export of the engine, which stays external. The root, `StyleRegistry` and its
// types, from the engine's Next.js package: its built file carries the engine's own `'use client'`, so a
// server layout that imports this entry renders the registry as a client component
// (`src/clientBoundary.test.ts`). `config`, `withGild` for `next.config.ts`, and `runtime`, `compiled`,
// from the engine's compiler for Turbopack.
export default defineConfig({
  entry: { index: 'src/index.ts', config: 'src/config.ts', runtime: 'src/runtime.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
})
