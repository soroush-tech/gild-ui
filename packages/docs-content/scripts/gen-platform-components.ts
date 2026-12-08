// Writes `src/platformComponents.json`, the components of Vue, React Native and React Hybrid that have
// a page on the site: the entry points whose folder has a README, and the members of their families.
// `--check` fails when the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { platformComponentsOf, platformMembersOf } from '../src/node/platformComponents'

const SECTIONS = ['vue', 'react-native', 'react-hybrid'] as const

const path = fileURLToPath(new URL('../src/platformComponents.json', import.meta.url))
const text = `${JSON.stringify(
  Object.fromEntries(
    SECTIONS.map((section) => [
      section,
      { components: platformComponentsOf(section), members: platformMembersOf(section) },
    ])
  ),
  null,
  2
)}\n`

if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== text) {
    console.error('src/platformComponents.json is out of date: run `pnpm gen:platform-components`.')
    process.exit(1)
  }
} else {
  writeFileSync(path, text)
}
