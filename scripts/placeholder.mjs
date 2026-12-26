// Prepares the 0.0.0 placeholder of a new package name, for the owner to publish:
//
//   pnpm placeholder @gild-ui/<name>
//
// A new package's first version on npm becomes `latest`, and npm sets up a trusted publisher only for
// a package that exists, so the release workflow cannot publish a new name until a 0.0.0 holds it. This
// writes that 0.0.0 (package.json, a README saying the name is reserved for Gild UI, the license) into a
// temporary folder and prints the `npm publish` command to run. It never publishes. The logic, and its
// tests, are packages/contract/src/placeholder.ts.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { nextSteps, parseArgs, writePlaceholder } from '../packages/contract/src/placeholder.ts'

const parsed = parseArgs(process.argv.slice(2))
if ('error' in parsed) {
  console.error(parsed.error)
  process.exit(1)
}
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const license = readFileSync(join(repoRoot, 'LICENSE.md'), 'utf8')
const dir = writePlaceholder(parsed.name, license)
console.log(nextSteps(parsed.name, dir).join('\n'))
