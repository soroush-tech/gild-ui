import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureBuilt } from './build'
import { isMet, judge, summary } from './expected'
import type { Expected, Result } from './expected'
import { checkLayers } from './layers'
import { checkList } from './lists'
import { listPrograms, runProgram } from './programs'

const contractDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const packagesDir = join(contractDir, '..')

/** The packages with an export list. */
export const LISTED = [
  'core',
  'shared',
  'hooks',
  'react-core',
  'react',
  'react-markdown',
  'react-native',
  'react-native-markdown',
  'react-hybrid',
  'vue',
  'vue-markdown',
  'next',
  'nuxt',
  'vite-react',
  'vite-vue',
]

/** The packages whose build the checks read, dependencies first. */
export const BUILT = LISTED

/**
 * Builds what is stale, then runs every export-list check, every type-test program and every guard of
 * the layers (`layers.ts`), and holds the failing set to `expected-failures.json`.
 */
export const checkAll = async () => {
  const built = ensureBuilt(packagesDir, BUILT)
  const results: Result[] = LISTED.map((name) => {
    const problems = checkList(
      join(contractDir, 'exports', `${name}.json`),
      join(packagesDir, name)
    )
    return { name: `exports/${name}`, ok: !problems.length, detail: problems.join('\n') }
  })
  const programs = join(contractDir, 'type-tests')
  const typed = await Promise.all(listPrograms(programs).map((name) => runProgram(programs, name)))
  results.push(
    ...typed.map((r) => ({ ...r, name: `types/${r.name}` })),
    ...checkLayers(packagesDir).map(({ name, problems }) => ({
      name: `guards/${name}`,
      ok: !problems.length,
      detail: problems.join('\n'),
    }))
  )
  const expected = JSON.parse(
    readFileSync(join(contractDir, 'expected-failures.json'), 'utf8')
  ) as Record<string, Expected>
  const verdict = judge(results, expected)
  return {
    built,
    results,
    expected,
    verdict,
    met: isMet(verdict),
    report: summary(verdict, expected, results),
  }
}
