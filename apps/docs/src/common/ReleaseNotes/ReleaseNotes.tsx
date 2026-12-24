import { View } from '@gild-ui/react/View'
import { Preview } from '@gild-ui/react-markdown/Preview'
import type { DocsSection } from '#src/common/nav'
import { formerReleaseNotesFor, releaseNotesFor } from './utils/releaseNotesFor'
import { titleByVersion } from './utils/titleByVersion'

export interface ReleaseNotesProps {
  pkg: DocsSection
  /**
   * The releases the package published under a former name instead, each headed by that name and
   * its version, as a version may repeat one of the package's own.
   */
  isFormer?: boolean
}

/** The package's version history, rendered from its in-repo release-notes files. */
export function ReleaseNotes({ pkg, isFormer = false }: Readonly<ReleaseNotesProps>) {
  const notes = isFormer ? formerReleaseNotesFor(pkg) : releaseNotesFor(pkg)
  return (
    <View as="section">
      {notes.map(({ version, body }) => (
        <View key={version} mb={4}>
          <Preview>{isFormer ? body : titleByVersion(body)}</Preview>
        </View>
      ))}
    </View>
  )
}
