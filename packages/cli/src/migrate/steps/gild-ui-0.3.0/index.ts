// Gild UI 0.2.x to 0.3.0. A minor below 1.0.0 is breaking by semver, so the family moves together:
// an app on any of its packages at 0.2.x takes the step, the runner moves `@gild-ui/react` and the
// app's own package to `^0.3.0` where the app lists them, and this step the other packages of the
// family. The MCP server moved too: its package, its bin and its hosted address (mcp.ts), and so did
// the command line, to `@gild-ui/cli` at the family's version (cli.ts). A theme
// writes its lengths with px() and rem(), and configure takes no lengthKeys (lengths.ts). A theme that
// sets its skeleton in full sets skeleton.base, the Skeleton's fill (skeleton.ts). The rest of 0.3 joins
// this step as it lands (see README.md here).
import type { Change, MigrationApp, MigrationStep } from '#src/migrate/step'
import { rangeFor } from '#src/migrate/versions'
import { planCli } from './cli'
import { planLengths } from './lengths'
import { planMcp } from './mcp'
import { planSkeleton } from './skeleton'

const VERSION = '0.3.0'
const REACT = '@gild-ui/react'

/** The packages of the family besides `@gild-ui/react`, released at one version with it. */
export const FAMILY = [
  '@gild-ui/core',
  '@gild-ui/hooks',
  '@gild-ui/react-hybrid',
  '@gild-ui/react-markdown',
  '@gild-ui/react-native',
  '@gild-ui/react-native-markdown',
  '@gild-ui/vue',
  '@gild-ui/vue-markdown',
] as const

/** The family's packages the app lists, each moved to the new version where it is, the moves of the MCP server and the command line, and the themes' lengths and skeletons. */
const plan = (app: MigrationApp): Change[] => {
  const lengths = planLengths(app)
  return [
    ...FAMILY.filter(
      (name) =>
        app.packageJson.dependencies?.[name] !== undefined ||
        app.packageJson.devDependencies?.[name] !== undefined
    ).map((name): Change => ({
      kind: 'dependency',
      action: 'update',
      name,
      range: rangeFor(app, name, VERSION),
    })),
    ...planMcp(app),
    ...planCli(app),
    ...lengths,
    ...planSkeleton(app, lengths),
  ]
}

export const step: MigrationStep = {
  id: 'gild-ui-0.3.0',
  from: { package: [REACT, ...FAMILY], range: '0.2.x' },
  to: { package: REACT, version: '0.3.0' },
  summary:
    'Gild UI 0.2 to 0.3: the packages of the family move together, the MCP server moves to @gild-ui/mcp and its new address, the command line to @gild-ui/cli, a theme writes its lengths with px() and rem(), and a theme that sets its skeleton in full sets skeleton.base.',
  plan,
}
