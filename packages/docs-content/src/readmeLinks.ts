import {
  isPlatformSection,
  platformGuides,
  platformSectionIds,
  platformSections,
  type PlatformSection,
} from './platforms'
import {
  allDocComponents,
  componentLinkPath,
  docPagePath,
  entryGuides,
  sitePath,
  type ComponentNavItem,
  type DocsPackage,
} from './registry'
import { sections } from './sections'

/** Where the published docs live; component pages hang off this. */
export const DOCS_URL = 'https://gild-ui.soroush.design'

/** The repository: a link to a file the site has no page of goes to the file there. */
export const GITHUB_URL = 'https://github.com/soroush-tech/gild-ui'

/** The sections of the site whose packages' files are pages of it. */
export type LinkSection = DocsPackage | PlatformSection | 'cli' | 'mcp'

/** Where a link of a markdown file lands on the site: a section, and the path in it. */
export interface LinkTarget {
  section: LinkSection
  path: string
}

const LINK_SECTIONS: LinkSection[] = ['react', 'markdown', ...platformSectionIds, 'cli', 'mcp']

/** The README of a registered component, from the repo's root. */
export const readmeFileOf = (item: ComponentNavItem): string =>
  `packages/${sections[item.pkg].dir}/src/${item.readmePath}`

/**
 * The README of a component of the other platforms, from the repo's root; with a `member`, the
 * README of that member of the family (`packages/vue/src/Accordion/AccordionSummary/README.md`).
 */
export const platformReadmeFile = (
  section: PlatformSection,
  name: string,
  member?: string
): string => {
  const folder = member ? `${name}/${member}` : name
  return `packages/${sections[section].dir}/src/${folder}/README.md`
}

const componentFiles = new Map(allDocComponents.map((item) => [readmeFileOf(item), item]))

// The file of each lowercase page of the other platforms (`packages/nuxt/README.md`), with its page.
const guideFiles = new Map(
  platformSectionIds.flatMap((section) =>
    Object.entries(platformGuides[section] ?? {}).map(([guide, file]) => [
      file,
      { section, path: `/${guide}/` },
    ])
  )
)

// The page of a file of a package of the other platforms: a component's README
// (`src/Button/README.md`), or a member's (`src/Accordion/AccordionSummary/README.md`).
const platformPage = (section: PlatformSection, file: string): string | undefined => {
  const [, name, member] = /^src\/(\w+)\/(?:(\w+)\/)?README\.md$/.exec(file) ?? []
  const { components, members } = platformSections[section]
  if (member) return members[name]?.includes(member) ? `/${name}/${member}/` : undefined
  return components.includes(name) ? `/${name}/` : undefined
}

// The page of a file of the React package that is no component's README: a file of its `docs/`
// (`docs/theming.md`), or the README of an entry point's folder that a page of its docs documents
// (`src/theme/README.md`).
const reactPage = (file: string): string | undefined => {
  const doc = /^docs\/([\w-]+\.md)$/.exec(file)?.[1]
  if (doc) return docPagePath(doc)
  const entry = /^src\/([a-z]\w*)\/README\.md$/.exec(file)?.[1]
  return entry !== undefined && entry in entryGuides ? `/${entry}/` : undefined
}

/**
 * The page of the site a markdown file of the repo is (`packages/vue/src/Button/README.md`, from
 * the repo's root), the `#section` of a link to it kept: a component's README is its page (a
 * `#section` of it, in the reference, is on the specs page of a React component), a package's README
 * its section's overview, a doc of the React package the page it is. Undefined for a file the site has
 * no page of.
 */
export const pageOfFile = (file: string, hash = ''): LinkTarget | undefined => {
  const item = componentFiles.get(file)
  if (item) return { section: item.pkg, path: componentLinkPath(item, hash) }
  if (file === 'packages/hooks/README.md') return { section: 'react', path: `/hooks/${hash}` }
  if (file === 'packages/cli/docs/command-line.md') return { section: 'cli', path: `/${hash}` }
  const guide = guideFiles.get(file)
  if (guide) return { section: guide.section, path: `${guide.path}${hash}` }
  const [, dir, rest] = /^packages\/([\w-]+)\/(.+)$/.exec(file) ?? []
  const section = LINK_SECTIONS.find((id) => sections[id].dir === dir)
  if (!section) return undefined
  if (rest === 'README.md') return { section, path: `/${hash}` }
  let path: string | undefined
  if (isPlatformSection(section)) path = platformPage(section, rest)
  else if (section === 'react') path = reactPage(rest)
  return path === undefined ? undefined : { section, path: `${path}${hash}` }
}

/** `from`'s folder joined with a relative path; undefined for a path out of the repo. */
const resolvePath = (from: string, relative: string): string | undefined => {
  const parts = from.split('/').slice(0, -1)
  for (const segment of relative.split('/')) {
    if (segment === '..') {
      if (!parts.length) return undefined
      parts.pop()
    } else if (segment && segment !== '.') {
      parts.push(segment)
    }
  }
  return parts.join('/')
}

const isFile = (path: string): boolean => /\.\w+$/.test(path.slice(path.lastIndexOf('/') + 1))

/**
 * Where a link of a markdown file of the repo (`from`, its path from the repo's root) leads: the page
 * of the site the file it names is, keeping the `#section` it ends in, or that file on GitHub when the
 * site has no page of it. A folder is the README in it, or, for the folder of a family, the README of
 * the component it is named after (`../../../react/src/Tabs/` is `Tabs/Tabs/README.md`). An absolute
 * URL, an anchor, a site path and a path out of the repo are left as they are.
 */
export const readmeLinkTarget = (href: string, from: string): LinkTarget | string => {
  if (/^(?:[a-z][\w+.-]*:|#|\/)/i.test(href)) return href
  const [, relative, hash = ''] = /^([^#]*)(#.*)?$/.exec(href)!
  const path = resolvePath(from, relative)
  if (path === undefined) return href
  const name = path.slice(path.lastIndexOf('/') + 1)
  const files = isFile(path) ? [path] : [`${path}/README.md`, `${path}/${name}/README.md`]
  for (const file of files) {
    const page = pageOfFile(file, hash)
    if (page) return page
  }
  return `${GITHUB_URL}/${isFile(path) ? 'blob' : 'tree'}/main/${path}${hash}`
}

/** A markdown link's target: `](target)`. */
export const MARKDOWN_LINK = /\]\(([^)\s]+)\)/g

/**
 * A link of a markdown file of the repo as an absolute URL (`readmeLinkTarget`), on the site at
 * `origin`: lifted out of the repo - into llms.txt or an MCP response - a relative path points
 * nowhere, and neither does a path of the site (`/react/theme/`) a guide of it links.
 */
export const absoluteReadmeLink = (href: string, from: string, origin = DOCS_URL): string => {
  const target = readmeLinkTarget(href, from)
  if (typeof target !== 'string') return origin + sitePath(target.section, target.path)
  return /^\/(?!\/)/.test(target) ? origin + target : target
}

/** Rewrites every link of a markdown file of the repo (`from`) via `absoluteReadmeLink`. */
export const absoluteReadmeLinks = (markdown: string, from: string, origin = DOCS_URL): string =>
  markdown.replace(
    MARKDOWN_LINK,
    (_link, href: string) => `](${absoluteReadmeLink(href, from, origin)})`
  )
