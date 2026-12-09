import {
  DOCS_URL,
  absoluteReadmeLinks,
  allDocComponents,
  categoryOf,
  componentPagePath,
  importPackageOf,
  importSubpathOf,
  kebabCase,
  platformReadmeFile,
  platformSectionIds,
  platformSections,
  reactDocsOf,
  readmeFileOf,
  sections,
  sitePath,
  splitReadme,
  stripReadmeChrome,
  type ComponentNavItem,
  type DocsPackage,
  type PlatformSection,
} from '@gild-ui/docs-content'
import { loadReadme, loadRepoFile } from '@gild-ui/docs-content/node'
import type { ComponentRecord } from '../types'

export { DOCS_URL }

/**
 * The `package` a tool takes and a record shows: the package's name without its scope
 * (`react-markdown` for `@gild-ui/react-markdown`), which is also its folder. The docs section of
 * the React markdown package is `markdown`; every other section has the package's name.
 */
export const packageIdOf = (section: DocsPackage | PlatformSection): string =>
  section === 'markdown' ? 'react-markdown' : section

/** The package a consumer imports a component from. */
export const packageNameOf = importPackageOf

/** The subpath import a consumer writes for a component. */
export const importPathFor = (item: ComponentNavItem): string =>
  `import { ${item.name} } from '${importPackageOf(item)}/${importSubpathOf(item)}'`

// Markdown prose only: skip headings, badges, block quotes, HTML, and table or rule
// syntax, so the summary is the first real sentence a reader would see.
const isProse = (line: string): boolean =>
  line.trim().length > 0 && !/^(#|\[!\[|>|<|\||-{3,})/.test(line.trim())

/**
 * The first prose paragraph, ignoring anything inside a fenced code block. READMEs wrap
 * their prose, so a paragraph is collected to its blank line rather than stopping at the
 * first physical line - otherwise a summary is cut wherever the author happened to wrap.
 */
const firstProseParagraph = (markdown: string): string | undefined => {
  let fenced = false
  const paragraph: string[] = []
  for (const line of markdown.split('\n')) {
    if (line.trim().startsWith('```')) {
      fenced = !fenced
      continue
    }
    if (fenced) continue
    if (isProse(line)) paragraph.push(line.trim())
    else if (paragraph.length) break
  }
  return paragraph.length ? paragraph.join(' ') : undefined
}

// Abbreviations whose dot is not a sentence end. Without this, "items (e.g. a blog
// index), with ..." is cut to "items (e.g." - a summary that stops mid-parenthesis.
const ABBREVIATION = /\b(?:e\.g|i\.e|etc|vs|cf|approx|Dr|Mr|Ms|St|no)\.$/
// A lone capital before a dot is an initial only as part of a run, as in "J. R. R.
// Tolkien" - it counts when another initial sits on either side of it. Standing alone it
// ends the sentence, so "Select option A." stops there rather than swallowing the next.
// Anchored on start-of-string as well as whitespace: a paragraph can open on the run,
// as in "J. R. R. Tolkien wrote this."
const INITIAL = /(?:^|\s)[A-Z]\.$/
const AFTER_INITIAL = /(?:^|\s)[A-Z]\.\s[A-Z]\.$/
const BEFORE_INITIAL = /^\s+[A-Z]\./

/** Whether the dot ending `trimmed.slice(0, end)` closes a sentence. */
const endsSentence = (trimmed: string, end: number): boolean => {
  const upTo = trimmed.slice(0, end)
  if (ABBREVIATION.test(upTo)) return false
  const inRunOfInitials =
    INITIAL.test(upTo) && (BEFORE_INITIAL.test(trimmed.slice(end)) || AFTER_INITIAL.test(upTo))
  return !inRunOfInitials
}

/** The first sentence of a README's prose, used as the one-line inventory summary. */
export const summarize = (intro: string): string => {
  const line = firstProseParagraph(stripReadmeChrome(intro))
  if (!line) return ''
  const trimmed = line.trim()
  const sentence = /(?:^|\s)\S*?[.!?](?=\s|$)/g
  for (const match of trimmed.matchAll(sentence)) {
    const end = match.index + match[0].length
    if (endsSentence(trimmed, end)) return trimmed.slice(0, end).replace(/\s+/g, ' ')
  }
  return trimmed.replace(/\s+/g, ' ')
}

/** Reads every registered component's README and splits it into the served slices. */
const buildReactComponents = (): ComponentRecord[] =>
  allDocComponents.map((item) => {
    // Links are rewritten to site URLs: a README's `../View/` means nothing to a
    // caller reading this outside the repo.
    const { intro, api, examples } = splitReadme(
      absoluteReadmeLinks(loadReadme(item), readmeFileOf(item))
    )
    return {
      name: item.name,
      slug: item.slug,
      pkg: packageIdOf(item.pkg),
      packageName: packageNameOf(item),
      category: categoryOf(item),
      family: item.family,
      importPath: importPathFor(item),
      summary: summarize(intro),
      intro: stripReadmeChrome(intro),
      api,
      examples,
      url: `${DOCS_URL}${sitePath(item.pkg, componentPagePath(item))}`,
    }
  })

/**
 * The components of a package of Vue, React Native or React Hybrid: the entry points whose folder has
 * a README, the components the site has a page for. A README of a folder that is no entry (React Native's
 * `NativeSelect`, which says why it is not there) is no component: it has no import and no page.
 */
export const platformComponentNames = (section: PlatformSection): readonly string[] =>
  platformSections[section].components

/**
 * The props of a component of the other platforms whose README has no props reference of its own:
 * the same as the React component's, whose reference is served with a line that says so.
 */
export const reactProps = (
  name: string,
  section: PlatformSection,
  reactComponents: ComponentRecord[]
): string => {
  const { react } = platformSections[section]
  const counterpart = reactComponents.find(
    (item) => item.name === name && item.pkg === packageIdOf(react)
  )
  if (counterpart) {
    const same = `The props are those of \`${name}\` of \`${counterpart.packageName}\`: the same names, types and defaults (${counterpart.url}).`
    // A README with no props reference (Backdrop's) documents its props in its prose.
    return counterpart.api
      ? `${same} Its props reference:\n\n${counterpart.api}`
      : `${same} Its README documents them.`
  }
  const docPath = reactDocsOf[name]
  return docPath
    ? `The props are those of \`${name}\` of \`${sections[react].npm}\`, documented at ${DOCS_URL}${sitePath(react, docPath)}.`
    : ''
}

const buildPlatformComponents = (
  section: PlatformSection,
  reactComponents: ComponentRecord[]
): ComponentRecord[] => {
  const names = platformComponentNames(section)
  const packageName = sections[section].npm
  return names.map((name) => {
    const file = platformReadmeFile(section, name)
    const { intro, api, examples } = splitReadme(absoluteReadmeLinks(loadRepoFile(file), file))
    const page = sitePath(section, `/${name}/`)
    return {
      name,
      slug: kebabCase(name),
      pkg: packageIdOf(section),
      packageName,
      importPath: `import { ${name} } from '${packageName}/${name}'`,
      summary: summarize(intro),
      intro: stripReadmeChrome(intro),
      api: api || reactProps(name, section, reactComponents),
      examples,
      url: `${DOCS_URL}${page}`,
    }
  })
}

/**
 * Every component of the seven packages: React's and its markdown package's from the registry, then
 * those of Vue, React Native, their markdown packages and React Hybrid from their READMEs.
 */
export const buildComponents = (): ComponentRecord[] => {
  const reactComponents = buildReactComponents()
  return [
    ...reactComponents,
    ...platformSectionIds.flatMap((section) => buildPlatformComponents(section, reactComponents)),
  ]
}
