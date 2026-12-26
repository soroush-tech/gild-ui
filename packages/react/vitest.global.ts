import { resolve } from 'node:path'
import { build } from 'tsdown'

// The test of the built package loads dist/, and its build requires the dist of the core, of the
// shared code, of the shared React code and of the hooks, which the workspace otherwise serves as
// source. All are built before the suite.
export default async function setup() {
  await build({ config: true, cwd: resolve('../core'), logLevel: 'silent' })
  await build({ config: true, cwd: resolve('../shared'), logLevel: 'silent' })
  await build({ config: true, cwd: resolve('../react-core'), logLevel: 'silent' })
  await build({ config: true, cwd: resolve('../hooks'), logLevel: 'silent' })
  await build({ config: true, logLevel: 'silent' })
}
