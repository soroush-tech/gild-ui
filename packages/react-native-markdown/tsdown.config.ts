import { platformBuild } from '@gild-ui/shared/build/tsdown'
import { defineConfig } from 'tsdown'

export default defineConfig({
  ...platformBuild(new URL('package.json', import.meta.url)),
  // The declarations of the CommonJS build keep an import that loads a package for its declarations
  // alone (`import '@gild-ui/core/syntax'`, which adds `theme.syntax`), as the ESM build's do.
  dts: { sideEffects: true },
  // The build reads the sources, not the tests.
  tsconfig: 'tsconfig.build.json',
})
