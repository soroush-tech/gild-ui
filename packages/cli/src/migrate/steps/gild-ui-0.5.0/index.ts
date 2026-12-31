// Gild UI 0.4.x to 0.5.0. A minor below 1.0.0 is breaking by semver, so the family moves together:
// an app on any of its packages at 0.4.x takes the step, the runner moves `@gild-ui/react` and the
// app's own package to `0.5.0` where the app lists them, and this step the other packages of the
// family, `@gild-ui/next` (in the family from 0.4.0), the MCP server and the command line among them.
// `styleCache` is deprecated in 0.5 (removed in 0.6) for `getStyleCache()`, which the step writes in its
// place, and the cache is typed as the engine's `Cache` (it was `UmberCache`), so a read of a member only
// `UmberCache` has is reported (styleCache.ts). The rest of 0.5 joins this step as it lands (see
// README.md here).
import type { Change, MigrationApp, MigrationStep } from '#src/migrate/step'
import { rangeFor } from '#src/migrate/versions'
import { FAMILY } from '../gild-ui-0.3.0'
import { CLI_PACKAGE } from '../gild-ui-0.3.0/cli'
import { MCP_PACKAGE } from '../gild-ui-0.3.0/mcp'
import { NEXT_PACKAGE } from '../gild-ui-0.4.0/next'
import { planStyleCache } from './styleCache'

const VERSION = '0.5.0'
const REACT = '@gild-ui/react'

/** The packages the step moves besides `@gild-ui/react`: the family's, `@gild-ui/next`, the MCP server and the command line. */
export const MOVED = [...FAMILY, NEXT_PACKAGE, MCP_PACKAGE, CLI_PACKAGE] as const

/** The packages of the family, the MCP server and the command line the app lists, each moved to the new version where it is, `styleCache` rewritten to `getStyleCache()`, and what the step cannot rewrite or the new type breaks left to a person. */
const plan = (app: MigrationApp): Change[] => [
  ...MOVED.filter(
    (name) =>
      app.packageJson.dependencies?.[name] !== undefined ||
      app.packageJson.devDependencies?.[name] !== undefined
  ).map((name): Change => ({
    kind: 'dependency',
    action: 'update',
    name,
    range: rangeFor(app, name, VERSION),
  })),
  ...planStyleCache(app),
]

export const step: MigrationStep = {
  id: 'gild-ui-0.5.0',
  from: { package: [REACT, ...FAMILY], range: '0.4.x' },
  to: { package: REACT, version: '0.5.0' },
  summary:
    "Gild UI 0.4 to 0.5: the packages of the family move together, @gild-ui/next, the MCP server and the command line with them; styleCache, deprecated, becomes getStyleCache() where its import can be rewritten, and the cache is typed as the engine's Cache, so a read of a member only UmberCache has (key, compat, inserted, sheet, insert, registered by name) is left to a person.",
  plan,
}
