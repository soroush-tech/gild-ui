import { allDocComponents, readmeFileOf } from '#src/common/nav'
import { Readme } from '#src/common/Readme/Readme'
import { splitReadme } from '@gild-ui/docs-content'
import { splitAccessibility } from '#src/common/readmeText'
import { readmeForSlug } from './readmeSources'

export interface MdxReadmeProps {
  /** Component name as in Gild UI: `ButtonGroup`. */
  of: string
  /** Which README section to render. Default: `full`. */
  part?: 'full' | 'intro' | 'api' | 'examples'
}

/** MDX-facing Readme: renders a component README (or one section of it) by name. */
export function MdxReadme({ of, part = 'full' }: Readonly<MdxReadmeProps>) {
  const item = allDocComponents.find((component) => component.name === of)
  if (!item) throw new Error(`Unknown component "${of}" - register it in src/common/nav.ts`)
  const source = readmeForSlug(item.slug)
  const file = readmeFileOf(item)
  if (part === 'full') return <Readme source={source} file={file} />
  const sections = splitReadme(source)
  // The accessibility notes of a component are on its own tab; a family member has no page of its own.
  const text = item.family ? sections[part] : splitAccessibility(sections[part]).rest
  // The MDX page owns its own heading, so section renders drop the README chrome.
  return <Readme source={text} file={file} stripChrome={part === 'intro'} />
}
