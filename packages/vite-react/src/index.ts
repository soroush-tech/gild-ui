// The Vite plugins of a Gild UI app that writes the static CSS of its styled components to files at
// build time: the engine's compiler for React, and Gild UI's packages bundled into the code the
// compiler runs in Node, so that they and the app's setup module share one engine. The entry runs in
// the config of Vite only, never in a browser or a server render. The run-time half, `compiled()`, is
// `@gild-ui/vite-react/runtime`.
import { umber } from '@umber-style/vite-react'
import type { Plugin } from 'vite'

/**
 * The Vite plugins of a Gild UI app built with the compiler: `plugins: [react(), gild()]` in
 * `vite.config.ts`, with `compiled()` of `@gild-ui/vite-react/runtime` in the plugins of `configure`.
 * `vite build` writes the static base class of each exported styled component of the app to a CSS file;
 * `vite dev` is not changed. Gild UI's own components stay at run time.
 */
export function gild(): Plugin[] {
  return [
    umber(),
    {
      name: 'vite-react',
      // Without it the compiler runs another copy of the engine than the setup module configured. Applied
      // in serve too: the compiler resolves the app with a config for serve, which leaves out a plugin of build.
      config: () => ({ ssr: { noExternal: [/^@gild-ui\//] } }),
    },
  ]
}
