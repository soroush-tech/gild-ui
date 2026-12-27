import { Link } from '@gild-ui/react/Link'
import { Typography } from '@gild-ui/react/Typography'
import {
  componentByName,
  componentPagePath,
  platformOnly,
  platformSections,
  reactDocsOf,
  sections,
  type PlatformSection,
} from '#src/common/nav'
import { sectionPath } from '#src/common/sectionPath'

export interface ReactCounterpartProps {
  /** The section of the page: Vue, React Native, one of their markdown packages, or React Hybrid. */
  section: PlatformSection
  /** The component the page is about: a member of a family by its own name. */
  name: string
}

/**
 * The line of a Vue, React Native or React Hybrid component's page that sends the reader to the React
 * page of the same component, a member of a family's under its family: the site runs React alone, so
 * the live example is there, and the props are the same by design. Nothing for an entry point React
 * has no counterpart of (`animated`).
 */
export function ReactCounterpart({ section, name }: Readonly<ReactCounterpartProps>) {
  if (platformOnly[section]?.includes(name)) return null
  const { react } = platformSections[section]
  // A component React documents on a docs page rather than a page of its own (`Direction`).
  const docs = reactDocsOf[name]
  if (docs) {
    return (
      <Typography variant="body1" color="secondary" gutterBottom>
        Same props as in {sections[react].npm}: {name} is described in{' '}
        <Link href={sectionPath(react, docs)}>the React docs</Link>.
      </Typography>
    )
  }
  return (
    <Typography variant="body1" color="secondary" gutterBottom>
      Same props as in {sections[react].npm}:{' '}
      {react === 'react' ? 'the live example and the full props table are' : 'the full props are'}{' '}
      on{' '}
      <Link href={sectionPath(react, componentPagePath(componentByName.get(name)!))}>
        the React page of {name}
      </Link>
      .
    </Typography>
  )
}
