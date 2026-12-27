import { readFileSync } from 'node:fs'

// The options of the build that the Vue and markdown packages share: each `tsdown.config.ts` spreads
// them and adds what is its own.

/** What `platformBuild` gives `defineConfig` of `tsdown`. */
export interface PlatformBuild {
  entry: Record<string, string>
  format: ('esm' | 'cjs')[]
  dts: boolean
  clean: boolean
  deps: { dts: { alwaysBundle: RegExp[] } }
}

/**
 * One build entry per published export of `package.json`, so the list of entry points is kept once:
 * `./Button` is `src/Button/index.ts`, built to `dist/Button.*`, and `.` is `index`.
 */
export const entriesOf = (packageJson: URL): Record<string, string> => {
  const { exports } = JSON.parse(readFileSync(packageJson, 'utf8')) as {
    exports: Record<string, string>
  }
  return Object.fromEntries(
    Object.entries(exports).map(([subpath, file]) => [
      subpath === '.' ? 'index' : subpath.slice(2),
      file,
    ])
  )
}

/** The build of the package whose manifest is `packageJson`: ESM and CommonJS, with declarations. */
export const platformBuild = (packageJson: URL): PlatformBuild => ({
  entry: entriesOf(packageJson),
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  // `@gild-ui/shared` is a dependency: the code imports it by name. Its types are compiled into the
  // declarations, so `theme.components` is typed by this package's own map (`#theme-components`).
  deps: { dts: { alwaysBundle: [/^@gild-ui\/shared/] } },
})
