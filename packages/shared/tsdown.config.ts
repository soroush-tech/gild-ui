import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

// One build entry per module of `src`, so `@gild-ui/shared/theme/themes` is `src/theme/themes.ts`,
// built to `dist/theme/themes.*` (the `./*` pattern of `publishConfig.exports`). Left out: the tests,
// and the modules no built package imports - the build options (`build/`), the data of the stories
// (`stories/`) and the fixtures of the tests (`testing/`).
const src = fileURLToPath(new URL('src', import.meta.url))
const unpublished = new Set(['build', 'stories', 'testing'])
const modulesOf = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory())
      return unpublished.has(entry.name) && dir === src ? [] : modulesOf(path)
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : []
  })

export default defineConfig({
  entry: Object.fromEntries(
    modulesOf(src).map((file) => [
      relative(src, file).split(sep).join('/').replace(/\.ts$/, ''),
      file,
    ])
  ),
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
})
