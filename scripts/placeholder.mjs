// Prepares the 0.0.0 placeholder of a new package name, for the owner to publish:
//
//   pnpm placeholder @gild-ui/<name> [--otp <code>]
//
// A new package's first version on npm becomes `latest`, and npm sets up a trusted publisher only for
// a package that exists, so the release workflow cannot publish a new name until a 0.0.0 holds it. This
// writes that 0.0.0 (package.json, a README saying the name is reserved for Gild UI, the license) into a
// temporary folder and prints the `npm publish` command to run; given a one-time code (`--otp`), it
// runs that command itself and removes the folder once npm accepts it. The logic, and its tests, are
// packages/contract/src/placeholder.ts.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findNpmCli,
  nextSteps,
  parseArgs,
  publishArgs,
  publishedSteps,
  writePlaceholder,
} from '../packages/contract/src/placeholder.ts'

const parsed = parseArgs(process.argv.slice(2))
if ('error' in parsed) {
  console.error(parsed.error)
  process.exit(1)
}
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const license = readFileSync(join(repoRoot, 'LICENSE.md'), 'utf8')
const dir = writePlaceholder(parsed.name, license)
if (parsed.otp === undefined) {
  console.log(nextSteps(parsed.name, dir).join('\n'))
} else {
  // The npm of this Node.js, run by it: no command is looked up through PATH, and no shell is needed
  // for the npm.cmd of Windows.
  const npmCli = findNpmCli(process.execPath, existsSync)
  if (npmCli === undefined) {
    console.error(`\nThere is no npm next to ${process.execPath}: the folder is kept.\n`)
    console.error(nextSteps(parsed.name, dir).join('\n'))
    process.exit(1)
  }
  const run = spawnSync(process.execPath, [npmCli, ...publishArgs(dir, parsed.otp)], {
    stdio: 'inherit',
  })
  if (run.status !== 0) {
    console.error(`\nThe publish failed: the folder is kept.\n`)
    console.error(nextSteps(parsed.name, dir).join('\n'))
    process.exit(1)
  }
  rmSync(dir, { recursive: true, force: true })
  console.log(`\n${publishedSteps(parsed.name).join('\n')}`)
}
