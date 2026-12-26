import { sections } from '@gild-ui/docs-content'
import type { DocsSection } from '#src/common/nav'
import { compareSemver } from '#src/common/Readme/utils/compareSemver'

// Every package's release notes. Filename is the version - the same contract
// cd-packages.yml publishes from.
const files = import.meta.glob('packages/*/release-notes/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

// The notes of the releases a package published under a former name, kept in `former/`: their
// versions may repeat the package's own (`@soroush.design/cli@0.3.0`, `@gild-ui/cli@0.3.0`).
const formerFiles = import.meta.glob('packages/*/release-notes/former/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

type ReleaseNote = { version: string; body: string }

/** The notes in `folder` of the section's package, newest first. */
const notesIn = (pkg: DocsSection, folder: string, source: Record<string, string>): ReleaseNote[] =>
  Object.entries(source)
    .filter(([path]) => path.includes(`/${sections[pkg].dir}/${folder}/`))
    .map(([path, body]) => ({ version: path.split('/').pop()!.replace(/\.md$/, ''), body }))
    .sort((a, b) => compareSemver(b.version, a.version))

/**
 * A section's release notes, newest first. A section is a package that has been released, so
 * none found means the folder moved or was renamed without its description: that fails the
 * build rather than rendering an empty page.
 */
export const releaseNotesFor = (
  pkg: DocsSection,
  source: Record<string, string> = files
): ReleaseNote[] => {
  const notes = notesIn(pkg, 'release-notes', source)
  if (notes.length === 0) {
    throw new Error(
      `No release notes for the "${pkg}" section: nothing in packages/${sections[pkg].dir}/release-notes/. ` +
        `Check the "dir" of "${pkg}" in packages/docs-content/src/sections.json.`
    )
  }
  return notes
}

/** The notes of the releases a section's package published under a former name, newest first; often none. */
export const formerReleaseNotesFor = (
  pkg: DocsSection,
  source: Record<string, string> = formerFiles
): ReleaseNote[] => notesIn(pkg, 'release-notes/former', source)
