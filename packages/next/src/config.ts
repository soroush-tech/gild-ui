// The config of a Next.js app whose `next build` writes the static CSS of its styled components to
// files: the engine's `withUmber`, told that the setup comes through Gild UI's packages. It runs in
// `next.config.ts` only, never in a page. The run-time half, `compiled()`, is `@gild-ui/next/runtime`.
import type { NextConfig } from 'next'
import { withUmber, type ConfigFunction } from '@umber-style/turbopack-next'

/**
 * The config of a Next.js app of the App Router built with the compiler:
 * `export default withGild(nextConfig)` in `next.config.ts`, with `compiled()` of
 * `@gild-ui/next/runtime` in the plugins of `configure`. It takes the config object or function of
 * Next.js and returns a config function. `next build` with Turbopack writes the static base class of
 * each exported styled component of the app to a CSS file; `next dev` is not changed. Gild UI's own
 * components stay at run time.
 */
export function withGild(nextConfig?: NextConfig | ConfigFunction): ConfigFunction {
  return withUmber(nextConfig, { packages: ['@gild-ui/*'] })
}
