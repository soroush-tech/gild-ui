// The Vite plugins of a Gild UI app that writes the static CSS of its styled components to files at
// build time: the engine's compiler for React, told that the setup comes through Gild UI's packages. The
// entry runs in the config of Vite only, never in a browser or a server render. The run-time half,
// `compiled()`, is `@gild-ui/vite-react/runtime`.
import { umber } from '@umber-style/vite-react'
import type { Plugin } from 'vite'

/**
 * The Vite plugins of a Gild UI app built with the compiler: `plugins: [react(), gild()]` in
 * `vite.config.ts`, with `compiled()` of `@gild-ui/vite-react/runtime` in the plugins of `configure`.
 * `vite build` writes the static base class of each exported styled component of the app to a CSS file;
 * `vite dev` is not changed. Gild UI's own components stay at run time.
 */
export function gild(): Plugin[] {
  return [umber({ packages: ['@gild-ui/*'] })]
}
