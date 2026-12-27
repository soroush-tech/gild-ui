// Copies the `#...` aliases of each package's tsconfig.json `paths` (`#contract/*`, the single-file maps)
// into the `imports` of its package.json, for the packages that have `imports` (`#src/*`, `#root/*`).
// Vite answers a `#...` from `imports` first and fails on a name missing there instead of reading
// `paths`, so the two must agree; tsc reads `paths` first. Run `pnpm gen:import-aliases`; the pre-commit
// hook and the CI lint job run it with --check, which fails when a package.json has drifted from its
// tsconfig.json. The logic, and its tests, are packages/contract/src/importAliases.ts; the rule is the
// `imports` skill.
import { writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { importAliasChanges } from '../packages/contract/src/importAliases.ts'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const changes = importAliasChanges(repoRoot)
for (const { file, after } of changes) {
  const name = relative(repoRoot, file).replaceAll('\\', '/')
  if (check)
    console.error(`${name}: its imports differ from the # aliases of its tsconfig.json paths`)
  else {
    writeFileSync(file, after)
    console.log(`wrote ${name}`)
  }
}
if (check && changes.length > 0) {
  console.error('Run `pnpm gen:import-aliases`.')
  process.exit(1)
}
if (changes.length === 0)
  console.log('The package.json imports hold the # aliases of tsconfig.json paths.')
