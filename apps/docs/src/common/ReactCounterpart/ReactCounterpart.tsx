import { Link } from '@gild-ui/react/Link'
import { Typography } from '@gild-ui/react/Typography'
import { platformSections, reactDocsOf, sections, type PlatformSection } from 'src/common/nav'
import { sectionPath } from 'src/common/sectionPath'

export interface ReactCounterpartProps {
  /** The section of the page: Vue, React Native or one of their markdown packages. */
  section: PlatformSection
  /** The component the page is about. */
  name: string
}

/**
 * The line of a Vue or React Native component's page that sends the reader to the React page of
 * the same component: the site runs React alone, so the live example is there, and the props are
 * the same by design.
 */
export function ReactCounterpart({ section, name }: Readonly<ReactCounterpartProps>) {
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
      on <Link href={sectionPath(react, `/${name}/`)}>the React page of {name}</Link>.
    </Typography>
  )
}
