import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  absoluteReadmeLinks,
  platformSectionIds,
  sections,
  sitePath,
  stripReadmeChrome,
  type DocsPackage,
  type PlatformSection,
} from '@gild-ui/docs-content'
import { loadPackageFile, loadRepoFile, packageDir } from '@gild-ui/docs-content/node'
import type { DocRecord } from '../types'
import { DOCS_URL, packageIdOf } from './components'

interface DocSource {
  id: string
  title: string
  summary: string
  /** Reads the doc body from disk. */
  read: () => string
  url?: string
}

/**
 * A markdown file of the repo, by its path from the repo's root, its relative links made URLs: of
 * the site for a file that is a page of it, of GitHub for any other.
 */
const readDoc = (file: string): string => absoluteReadmeLinks(loadRepoFile(file), file)

/** Wraps a source file in a fenced block so it reads as copy-this, not prose. */
const asCode = (source: string, lang: string, note: string): string =>
  `${note}\n\n\`\`\`${lang}\n${source.trimEnd()}\n\`\`\`\n`

const GUIDES: DocSource[] = [
  {
    id: 'installation',
    title: 'Installation',
    summary: 'Install the packages and their peer dependencies.',
    read: () => readDoc('apps/docs/content/docs/installation.md'),
    url: `${DOCS_URL}${sitePath('react', '/installation/')}`,
  },
  {
    id: 'usage',
    title: 'Usage',
    summary: 'Wrap the app in ThemeProvider and render the first component.',
    read: () => readDoc('apps/docs/content/docs/usage.md'),
    url: `${DOCS_URL}${sitePath('react', '/usage/')}`,
  },
  {
    id: 'theming',
    title: 'Theming',
    summary: 'The Theme type, the scales it carries, and how createTheme composes one.',
    read: () => readDoc('packages/react/docs/theming.md'),
    url: `${DOCS_URL}${sitePath('react', '/theme/')}`,
  },
  {
    id: 'customization',
    title: 'How to customize',
    summary: 'Override component styles through theme.components and style props.',
    read: () => readDoc('packages/react/docs/customization.md'),
    url: `${DOCS_URL}${sitePath('react', '/customization/')}`,
  },
  {
    id: 'setup',
    title: 'New app setup',
    summary:
      'End-to-end checklist for a new app: fonts, global reset, providers, theme - then the setup of Vue, React Native and React Hybrid: install, the themes file and its registration, configure.',
    read: () =>
      [
        readDoc('packages/react/docs/consumer/setup.md').trimEnd(),
        ...PLATFORM_SETUPS.map(
          ([section, title]) =>
            `## ${title} (\`${sections[section].npm}\`)\n\n${platformSetup(section)}`
        ),
      ].join('\n\n') + '\n',
  },
  {
    id: 'layout-kit',
    title: 'App layout kit',
    summary:
      'App-level components to copy verbatim - PageCard, PageHeader, Pill, StatusBadge, TabNav and friends.',
    read: () => readDoc('packages/react/docs/consumer/layout-kit.md'),
  },
  {
    id: 'brand-theme',
    title: 'Brand theme (theme.ts)',
    summary: 'The brand light and dark theme, ready to drop into an app as theme.ts.',
    read: () =>
      asCode(
        loadPackageFile('react', 'docs/consumer/theme.ts'),
        'ts',
        'Copy this verbatim into your app as `theme.ts`.'
      ),
  },
  {
    id: 'providers',
    title: 'Providers (Next.js App Router)',
    summary:
      'The client Providers file of the Next.js App Router set-up, which registers the theme.',
    read: () =>
      asCode(
        loadPackageFile('react', 'docs/consumer/providers.tsx'),
        'tsx',
        'Copy this verbatim into your app as `providers.tsx`.'
      ),
  },
  {
    id: 'gild-ui-overview',
    title: 'Gild UI overview (@gild-ui/react)',
    summary: 'The package README: what ships, the import contract, and the component inventory.',
    read: () => stripReadmeChrome(readDoc('packages/react/README.md')),
    url: `${DOCS_URL}${sitePath('react', '/')}`,
  },
  {
    id: 'markdown-overview',
    title: 'Markdown package overview',
    summary: 'The headless markdown editor and renderer built on Gild UI.',
    read: () => stripReadmeChrome(readDoc('packages/react-markdown/README.md')),
    url: `${DOCS_URL}${sitePath('markdown', '/')}`,
  },
  {
    id: 'hooks',
    title: 'Hooks',
    summary:
      'The React hooks that belong to no component and no theme, and which of them need a browser.',
    read: () => stripReadmeChrome(readDoc('packages/hooks/README.md')),
    url: `${DOCS_URL}${sitePath('react', '/hooks/')}`,
  },
]

/** The README of a package of the other platforms, its links made site URLs. */
const platformReadme = (section: PlatformSection): string =>
  stripReadmeChrome(readDoc(`packages/${sections[section].dir}/README.md`))

/** The opening section of a README: what is under its first `## ` heading, up to the next one. */
export const openingSection = (markdown: string): string => {
  const lines = markdown.split('\n')
  const start = lines.findIndex((line) => line.startsWith('## ')) + 1
  const end = lines.findIndex((line, index) => index >= start && line.startsWith('## '))
  return lines
    .slice(start, end === -1 ? undefined : end)
    .join('\n')
    .trim()
}

/**
 * How an app sets a package of the other platforms up: the opening section of its README, under its
 * title - the install line, the themes file with its registration, and `configure`.
 */
const platformSetup = (section: PlatformSection): string => openingSection(platformReadme(section))

/** The platforms whose setup follows React's in the setup guide. */
const PLATFORM_SETUPS: Array<[PlatformSection, string]> = [
  ['vue', 'Vue'],
  ['react-native', 'React Native'],
  ['react-hybrid', 'React Hybrid'],
]

const PLATFORM_TITLES: Record<PlatformSection, string> = {
  vue: 'Gild UI for Vue',
  'vue-markdown': 'Markdown for Vue',
  'react-native': 'Gild UI for React Native',
  'react-native-markdown': 'Markdown for React Native',
  'react-hybrid': 'Gild UI for React Hybrid',
}

const PLATFORM_OVERVIEWS: DocSource[] = platformSectionIds.map((section) => ({
  id: `${section}-overview`,
  title: `${PLATFORM_TITLES[section]} overview`,
  summary: `The README of ${sections[section].npm}: install, set up, and how it maps the props of the React package.`,
  read: () => platformReadme(section),
  url: `${DOCS_URL}${sitePath(section, '/')}`,
}))

/** Release notes are named by version: the newest first. */
const byVersionDescending = (a: string, b: string): number =>
  b.localeCompare(a, 'en', { numeric: true })

/** Every release note of a package, the newest first. */
export const releaseNotes = (section: DocsPackage | PlatformSection): string => {
  const dir = join(packageDir(section), 'release-notes')
  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .sort(byVersionDescending)
    .map((file) => loadPackageFile(section, `release-notes/${file}`).trim())
    .join('\n\n')
}

const RELEASE_NOTES: DocSource[] = (['react', 'markdown', ...platformSectionIds] as const).map(
  (section) => ({
    id: `${packageIdOf(section)}-release-notes`,
    title: `Release notes of ${sections[section].npm}`,
    summary: `What changed in each version of ${sections[section].npm}, the newest first.`,
    read: () => releaseNotes(section),
    url: `${DOCS_URL}${sitePath(section, '/releases/')}`,
  })
)

/** Every guide and reference document the server serves, read from disk. */
export const buildDocs = (): DocRecord[] =>
  [...GUIDES, ...PLATFORM_OVERVIEWS, ...RELEASE_NOTES].map(({ id, title, summary, read, url }) => ({
    id,
    title,
    summary,
    body: read(),
    ...(url ? { url } : {}),
  }))
