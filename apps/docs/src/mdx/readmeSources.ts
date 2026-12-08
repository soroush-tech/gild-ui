import {
  platformSections,
  sections,
  type DocsPackage,
  type PlatformSection,
} from '@gild-ui/docs-content'
import { allDocComponents } from 'src/common/nav'

// Every component README as a raw string, resolved at build time: React
// (both glob levels - container primaries live at Table/Table/README.md) and markdown.
const designSystemTop = import.meta.glob('packages/react/src/*/README.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const designSystemNested = import.meta.glob('packages/react/src/*/*/README.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const markdown = import.meta.glob('packages/react-markdown/src/*/README.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const sources = { ...designSystemTop, ...designSystemNested, ...markdown }

const findSource = (pkg: DocsPackage, readmePath: string): string | undefined =>
  Object.entries(sources).find(([key]) =>
    key.endsWith(`/${sections[pkg].dir}/src/${readmePath}`)
  )?.[1]

// The components of Vue, React Native, their markdown packages and React Hybrid: each README is its
// page.
const platforms = import.meta.glob(
  'packages/{vue,vue-markdown,react-native,react-native-markdown,react-hybrid}/src/*/README.md',
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>

// Keyed by the path under `packages/`: `/vue/src/Button/README.md`.
const platformSources = new Map(
  Object.entries(platforms).map(([key, source]) => [
    key.slice(key.lastIndexOf('packages/') + 'packages'.length),
    source,
  ])
)

/**
 * The raw README of a component of Vue, React Native, their markdown packages or React Hybrid;
 * throws on a component the section has no page for.
 */
export const platformReadme = (section: PlatformSection, name: string): string => {
  const source =
    platformSections[section].components.includes(name) &&
    platformSources.get(`/${sections[section].dir}/src/${name}/README.md`)
  if (!source) throw new Error(`No README for ${name} of the "${section}" section`)
  return source
}

/** The raw README source for a component slug; throws on a slug the registry doesn't know. */
export const readmeForSlug = (slug: string): string => {
  const item = allDocComponents.find((component) => component.slug === slug)
  const source = item && findSource(item.pkg, item.readmePath)
  if (!source) throw new Error(`No README for component slug "${slug}"`)
  return source
}
