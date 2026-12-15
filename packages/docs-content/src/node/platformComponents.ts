import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { PlatformSection } from '../platforms'
import { listComponentReadmes, packageDir } from './loadReadme'

/** The subpaths a package publishes, without `./`: its entry points. */
const entriesOf = (section: PlatformSection): string[] => {
  const { publishConfig } = JSON.parse(
    readFileSync(join(packageDir(section), 'package.json'), 'utf8')
  ) as { publishConfig: { exports: Record<string, unknown> } }
  return Object.keys(publishConfig.exports).map((subpath) => subpath.slice(2))
}

/**
 * The components of a section of another platform that have a page: the entry points whose folder
 * has a README (`src/<Name>/README.md`), as the files on disk say. `platformComponents.json` holds
 * them for the site, which runs in a browser too; `scripts/gen-platform-components.ts` writes it.
 */
export const platformComponentsOf = (section: PlatformSection): string[] => {
  const entries = entriesOf(section)
  return listComponentReadmes(section)
    .map((path) => path.split('/'))
    .filter((parts) => parts.length === 2 && entries.includes(parts[0]))
    .map(([name]) => name)
}

/**
 * The members of each family of a section of another platform: the READMEs in the folder of a
 * component that has a page (`src/Accordion/AccordionSummary/README.md`), its primary's
 * (`src/Accordion/Accordion/README.md`) among them. Each has a page under its family's, as a member
 * of a React family has.
 */
export const platformMembersOf = (section: PlatformSection): Record<string, string[]> => {
  const components = platformComponentsOf(section)
  const members: Record<string, string[]> = {}
  for (const [family, member] of listComponentReadmes(section).map((path) => path.split('/'))) {
    if (member !== 'README.md' && components.includes(family)) {
      members[family] = [...(members[family] ?? []), member]
    }
  }
  return members
}
