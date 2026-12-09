import { platformBuild } from '@gild-ui/shared/build/tsdown'
import { defineConfig } from 'tsdown'

export default defineConfig(platformBuild(new URL('package.json', import.meta.url)))
