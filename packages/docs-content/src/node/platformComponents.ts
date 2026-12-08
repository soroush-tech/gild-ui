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
