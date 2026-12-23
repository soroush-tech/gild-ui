// The bundle is generated from repo sources at build time and inlined by the bundler,
// so the server never touches a filesystem at runtime - the same content ships to the
// Cloudflare Worker and to the npm package.
import { bundle } from './generated/content'
import type { ComponentRecord, ContentBundle, DocRecord, VersionContent } from './types'
import { normalizeVersion } from './versions'

export const content: ContentBundle = bundle

// Both lookups take the bundle to search rather than closing over `content`, so a server
// built with `createMcpServer(customBundle)` resolves names against the same content its
// listings render. They default to the shipped bundle for the ordinary case.

/**
 * Case-insensitive component lookup by name or slug, in one package when `pkg` is given. A name in
 * more than one package resolves to the first: React's, which the others share their props with.
 */
export const findComponent = (
  query: string,
  source: VersionContent = content,
  pkg?: string
): ComponentRecord | undefined => {
  const needle = query.trim().toLowerCase()
  return source.components.find(
    (component) =>
      (!pkg || component.pkg === pkg) &&
      (component.name.toLowerCase() === needle || component.slug.toLowerCase() === needle)
  )
}

/**
 * The docs of one version of Gild UI: the latest's when `version` is omitted, else the release of
 * that version - `0.3` and `0.3.x` are the newest 0.3 the bundle has. Undefined for a version it
 * has no docs of.
 */
export const findVersion = (
  version: string | undefined,
  source: ContentBundle = content
): VersionContent | undefined => {
  if (version === undefined) return source
  // Newest first, so a version written in part (`0.3`, `0.3.x`, `0`) is the newest it matches.
  const all: VersionContent[] = [source, ...source.releases]
  const written = /^[v^~=\s]*(\d+(?:\.\d+)?)(?:\.x)?\s*$/i.exec(version)?.[1]
  if (written !== undefined) return all.find((item) => item.version.startsWith(`${written}.`))
  const exact = normalizeVersion(version)
  return all.find((item) => item.version === exact)
}

/** Doc lookup by exact id, case-insensitive. */
export const findDoc = (id: string, source: VersionContent = content): DocRecord | undefined => {
  const needle = id.trim().toLowerCase()
  return source.docs.find((doc) => doc.id.toLowerCase() === needle)
}
