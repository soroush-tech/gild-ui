import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { packageDir } from '@gild-ui/docs-content/node'
import type { VersionContent } from '../types'
import { compareVersions } from '../versions'

/**
 * Where the docs of each release of Gild UI are kept, one file a release: `versions/<version>.json`,
 * written by `pnpm --filter @gild-ui/mcp snapshot` when the release is published, and committed.
 */
export const releasesDir = (): string => join(packageDir('mcp'), 'versions')

const SNAPSHOT_FILE = /^(\d+\.\d+\.\d+)\.json$/

/** The docs of a version as a release keeps them: what the tools read, and nothing of the server. */
export const snapshotOf = ({
  version,
  components,
  docs,
  tokens,
}: VersionContent): VersionContent => ({
  version,
  components,
  docs,
  tokens,
})

/**
 * The docs of every release kept in `dir`, the newest first - but `current`'s, the version the repo
 * is at, whose docs are its own sources. A file that holds another version than its name, or a
 * release after `current`, fails: either would serve the wrong docs.
 */
export const readReleases = (current: string, dir: string = releasesDir()): VersionContent[] => {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .flatMap((file) => {
      const version = SNAPSHOT_FILE.exec(file)?.[1]
      if (version === undefined || version === current) return []
      const release = JSON.parse(readFileSync(join(dir, file), 'utf8')) as VersionContent
      if (release.version !== version) {
        throw new Error(`versions/${file} holds the docs of ${release.version}, not ${version}.`)
      }
      if (compareVersions(version, current) > 0) {
        throw new Error(`versions/${file} is of a release after ${current}, the repo's version.`)
      }
      return [snapshotOf(release)]
    })
    .sort((a, b) => compareVersions(b.version, a.version))
}

/**
 * Keeps the docs of `bundle`'s version as a release's, in `dir`; answers the file written. A
 * prerelease keeps none: its docs are the next release's, still being written.
 */
export const writeSnapshot = (bundle: VersionContent, dir: string = releasesDir()): string => {
  if (!SNAPSHOT_FILE.test(`${bundle.version}.json`)) {
    throw new Error(`${bundle.version} is a prerelease: only a release keeps its docs.`)
  }
  mkdirSync(dir, { recursive: true })
  const file = join(dir, `${bundle.version}.json`)
  writeFileSync(file, `${JSON.stringify(snapshotOf(bundle), null, 2)}\n`)
  return file
}
