// The two runs of the tests (web and phone) each write their coverage to a folder of their own. CI
// uploads one file, `coverage/lcov.info`: this writes both reports into it, one after the other. A
// file both runs load has a record from each, which the coverage service merges.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const coverage = (path) => fileURLToPath(new URL(`../coverage/${path}`, import.meta.url))

writeFileSync(
  coverage('lcov.info'),
  ['web', 'native'].map((run) => readFileSync(coverage(`${run}/lcov.info`), 'utf8')).join('')
)
