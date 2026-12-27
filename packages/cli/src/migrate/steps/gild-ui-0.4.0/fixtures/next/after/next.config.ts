import type { NextConfig } from 'next'

const config: NextConfig = {
  transpilePackages: ['@gild-ui/react'],
  // The registry's module is loaded once, by the root layout.
  experimental: { optimizePackageImports: ['@gild-ui/react/next'] },
}

export default config
