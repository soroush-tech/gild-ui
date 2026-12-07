// `--tag` of init and create: the Gild UI version an app gets, read from the npm registry when the
// option names a dist-tag, and checked there when it names a version. The packages are released in
// lockstep, so the React package's versions stand for every Gild UI package the commands write. It
// is the only request the command line makes besides the install, and only with --tag.
import { APP_PACKAGE } from './designSystemPackage'
import { isVersion } from './migrate/versions'

/** The dist-tags `--tag` takes by name; any other value is one exact version. */
export const TAGS: readonly string[] = ['alpha', 'rc']

/** What the registry says of a package: its dist-tags, and every version it has. */
export interface PackageVersions {
  distTags: Record<string, string>
  versions: string[]
}

/** Reads a package's versions from the registry: the seam the tests answer instead of the network. */
export type ReadVersions = (name: string) => Promise<PackageVersions>

const DEFAULT_REGISTRY = 'https://registry.npmjs.org/'
const TIMEOUT_MS = 15_000

/** Why `--tag`'s value is wrong, or `undefined` when it is a tag or a version. */
export const findTagRefusal = (tag: string): string | undefined =>
  TAGS.includes(tag) || isVersion(tag)
    ? undefined
    : `--tag is ${TAGS.join(', ')} or a version (0.1.0-alpha.4), not ${tag}.`

/**
 * The versions of `name` on the registry npm runs with (`npm_config_registry`, which `npx` sets),
 * else npm's own. A package the registry does not have has none.
 */
export async function fetchVersions(name: string): Promise<PackageVersions> {
  const registry = (process.env.npm_config_registry || DEFAULT_REGISTRY).replace(/\/?$/, '/')
  const response = await fetch(`${registry}${name.replace('/', '%2f')}`, {
    // The short form of the document: the tags and the versions, without each version's readme.
    headers: { accept: 'application/vnd.npm.install-v1+json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (response.status === 404) return { distTags: {}, versions: [] }
  if (!response.ok) throw new Error(`the registry answered ${response.status}`)
  const document = (await response.json()) as {
    'dist-tags': Record<string, string>
    versions: Record<string, unknown>
  }
  return { distTags: document['dist-tags'], versions: Object.keys(document.versions) }
}

/** Why a request did not go through: the network's own reason, when it gives one. */
const describeFailure = (error: Error) =>
  error.cause instanceof Error ? error.cause.message : error.message

/**
 * The version `tag` names on the registry - the one its dist-tag points at, or the version itself
 * - or why `command` cannot use it. Either way nothing is written yet.
 */
export async function resolveTag(
  tag: string,
  command: 'init' | 'create',
  readVersions: ReadVersions
): Promise<{ version: string } | { refusal: string }> {
  let known: PackageVersions
  try {
    known = await readVersions(APP_PACKAGE)
  } catch (error) {
    return {
      refusal: `${command} could not read the versions of ${APP_PACKAGE} from the npm registry: ${describeFailure(error as Error)}. Nothing was written: check the connection, or run it without --tag.`,
    }
  }
  const version = isVersion(tag) ? tag : known.distTags[tag]
  if (version === undefined) {
    const tags = Object.keys(known.distTags).join(', ') || 'none'
    return {
      refusal: `${APP_PACKAGE} has no ${tag} version on npm (its tags: ${tags}). Nothing was written.`,
    }
  }
  if (!known.versions.includes(version)) {
    return { refusal: `${APP_PACKAGE} ${version} is not on npm. Nothing was written.` }
  }
  return { version }
}
