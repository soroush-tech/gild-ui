import { sections, type DocsPage, type DocsSection } from '@gild-ui/docs-content'

// No alias import: the post-build scripts (checkRoutes.ts, emitRedirects.ts) load this module
// relatively, under tsx.

/**
 * The sections this site documents: Gild UI's, with its command line and its MCP server.
 * `@gild-ui/docs-content` describes more packages, for the MCP server; the others have docs of
 * their own elsewhere.
 */
export const SITE_SECTIONS = [
  'react',
  'markdown',
  'vue',
  'vue-markdown',
  'react-native',
  'react-native-markdown',
  'react-hybrid',
  'cli',
  'mcp',
] as const satisfies readonly DocsSection[]

/** A section of this site. */
export type SiteSection = (typeof SITE_SECTIONS)[number]

const isSiteSection = (id: string): id is SiteSection =>
  (SITE_SECTIONS as readonly string[]).includes(id)

/** The pages of the list that are on this site: none of a section documented elsewhere. */
export const sitePages = (pages: DocsPage[]): DocsPage[] => {
  const elsewhere = Object.values(sections)
    .filter(({ id }) => !isSiteSection(id))
    .map(({ route }) => `/${route}/`)
  return pages.filter(({ path }) => !elsewhere.some((prefix) => path.startsWith(prefix)))
}
