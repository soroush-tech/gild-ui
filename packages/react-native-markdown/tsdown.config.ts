import { platformBuild } from '@gild-ui/shared/build/tsdown'
import { defineConfig } from 'tsdown'

export default defineConfig({
  ...platformBuild(new URL('package.json', import.meta.url)),
  // The build reads the sources, not the tests.
  tsconfig: 'tsconfig.build.json',
})
