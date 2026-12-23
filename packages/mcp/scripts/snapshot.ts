// Keeps the docs of the version of Gild UI the repo is at, as a release's: run when the family's
// stable release is published, and commit the file it writes. From then on the server serves those
// docs to a tool given `version`, after the repo has moved on to the next version.
//
//   pnpm --filter @gild-ui/mcp snapshot     write versions/<version>.json
import { buildContent } from '../src/pipeline/build'
import { writeSnapshot } from '../src/pipeline/releases'

const file = writeSnapshot(await buildContent())
console.log(`snapshot: wrote ${file}. Commit it.`)
