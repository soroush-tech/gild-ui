import { loadPackageFile } from '@gild-ui/docs-content/node'
import type { ContentBundle } from '../types'
import { buildComponents } from './components'
import { buildDocs } from './docs'
import { buildMigrations } from './migrations'
import { readReleases } from './releases'
import { buildTokens } from './tokens'

const versionOf = (section: 'react' | 'mcp'): string =>
  (JSON.parse(loadPackageFile(section, 'package.json')) as { version: string }).version

/** The version of `@gild-ui/react` the bundle describes. */
export const designSystemVersion = (): string => versionOf('react')

/** The version of `@gild-ui/mcp`, the server that serves the bundle. */
export const serverVersion = (): string => versionOf('mcp')

/**
 * Assembles the whole content bundle: the docs of the version the repo is at from its own sources,
 * the guides of migrate, and the docs each earlier release kept in `versions/`.
 */
export const buildContent = async (): Promise<ContentBundle> => {
  const version = designSystemVersion()
  return {
    version,
    serverVersion: serverVersion(),
    components: buildComponents(),
    docs: buildDocs(),
    tokens: await buildTokens(),
    migrations: buildMigrations(),
    releases: readReleases(version),
  }
}
