import { fileURLToPath } from 'node:url'
import { platformBuild } from '@gild-ui/shared/build/tsdown'
import { defineConfig } from 'tsdown'

export default defineConfig({
  ...platformBuild(new URL('package.json', import.meta.url)),
  // The build reads the sources, not the tests.
  tsconfig: 'tsconfig.build.json',
  // The theme types of `@gild-ui/shared` type `theme.components` by the map `#theme-components`: in
  // this build, the components of this package (as `paths` of `tsconfig.json` says for the checker).
  alias: {
    '#theme-components': fileURLToPath(new URL('src/themeComponents.ts', import.meta.url)),
  },
})
