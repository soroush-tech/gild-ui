import { build } from 'tsdown'

// The test of the built package reads dist/, so the package is built before the suite.
export default async function setup() {
  await build({ config: true, logLevel: 'silent' })
}
