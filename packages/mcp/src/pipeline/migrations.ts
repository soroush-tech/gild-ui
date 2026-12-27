import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { absoluteReadmeLinks, sitePath } from '@gild-ui/docs-content'
import { loadRepoFile, repoRoot } from '@gild-ui/docs-content/node'
import type { MigrationGuide } from '../types'
import { compareVersions } from '../versions'
import { DOCS_URL, summarize } from './components'

/** Where the steps of `migrate` live, one folder a step: `gild-ui-<version>/`. */
const STEPS_DIR = 'packages/cli/src/migrate/steps'

const STEP_FOLDER = /^gild-ui-(\d+\.\d+\.\d+)$/

/**
 * The sections of a step's README about the step's own source files, parser and fixtures: for
 * whoever changes the step, not for an app that takes it.
 */
const INTERNAL_SECTIONS = new Set(['Files', 'The parser', 'Fixtures', 'Fixtures and tests'])

/** The id of every step of migrate, the oldest first: the order the command line runs them in. */
export const stepIds = (dir: string = join(repoRoot(), STEPS_DIR)): string[] =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && STEP_FOLDER.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => compareVersions(a.slice('gild-ui-'.length), b.slice('gild-ui-'.length)))

/** The range a step starts from, as its `index.ts` writes it: `from: { ..., range: '0.3.x' }`. */
export const startRange = (source: string, id: string): string => {
  const range = /\bfrom:\s*\{[^}]*?\brange:\s*'([^']+)'/.exec(source)?.[1]
  if (range === undefined) throw new Error(`The step ${id} names no range it starts from.`)
  return range
}

/**
 * Walks a markdown file's lines: `map` is given each, and whether it is code (a fence, or a line in
 * one); its answer replaces the line, and `undefined` drops it.
 */
const mapLines = (
  markdown: string,
  map: (line: string, isCode: boolean) => string | undefined
): string => {
  let inFence = false
  const lines: string[] = []
  for (const line of markdown.split('\n')) {
    const isFence = /^\s*(```|~~~)/.test(line)
    if (isFence) inFence = !inFence
    const mapped = map(line, inFence || isFence)
    if (mapped !== undefined) lines.push(mapped)
  }
  return lines.join('\n')
}

/** A README without its title and the `## ` sections whose heading is in `headings`. */
export const withoutSections = (markdown: string, headings: ReadonlySet<string>): string => {
  let isDropping = false
  return mapLines(markdown, (line, isCode) => {
    if (!isCode && line.startsWith('# ')) return undefined
    if (!isCode && line.startsWith('## ')) isDropping = headings.has(line.slice(3).trim())
    return isDropping ? undefined : line
  })
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Every heading one level down, so a step's sections sit under the step's own heading. */
export const demoteHeadings = (markdown: string): string =>
  mapLines(markdown, (line, isCode) => (!isCode && /^#{1,5} /.test(line) ? `#${line}` : line))

/** The guide of every step of migrate, from its README, the oldest first. */
export const buildMigrations = (): MigrationGuide[] =>
  stepIds().map((id) => {
    const folder = `${STEPS_DIR}/${id}`
    const readme = absoluteReadmeLinks(loadRepoFile(`${folder}/README.md`), `${folder}/README.md`)
    const body = withoutSections(readme, INTERNAL_SECTIONS)
    const version = id.slice('gild-ui-'.length)
    return {
      id,
      version,
      from: startRange(loadRepoFile(`${folder}/index.ts`), id),
      title: `Migrate to Gild UI ${version}`,
      summary: summarize(body),
      body: demoteHeadings(body),
      url: `${DOCS_URL}${sitePath('cli', '/')}`,
    }
  })
