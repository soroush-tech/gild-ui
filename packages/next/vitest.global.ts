import { build } from 'tsdown'

// The test of the client boundary reads dist/, so the package is built before the suite.
export default async function setup() {
  await build({ config: true, logLevel: 'silent' })
}
