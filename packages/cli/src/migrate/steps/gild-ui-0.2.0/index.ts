// Gild UI 0.1.x to 0.2.0. A minor below 1.0.0 is breaking by semver, so the family moves together:
// an app on any of its packages at 0.1.x takes the step (an app of only `@gild-ui/vue` too), the
// runner moves `@gild-ui/react` and the app's own package to `^0.2.0` where the app lists them, and
// this step the other packages of the family. The props, the entry points and the theme are the
// same, so no code is edited: every place that uses TransferList, whose lists lost a padding and a
// shadow they had by mistake, is reported (see README.md here), and the fixes that change what an
// app shows are the follow-up line. `@gild-ui/react-hybrid` is new in 0.2.0: no app is on it at 0.1.x.
import type { Change, MigrationApp, MigrationStep } from '#src/migrate/step'
import { rangeFor } from '#src/migrate/versions'
import { docsLink } from '../gild-ui-0.1.0/data'
import { reportTransferList } from './transferList'

const VERSION = '0.2.0'
const REACT = '@gild-ui/react'

/** The packages of the family besides `@gild-ui/react`, released at one version with it. */
export const FAMILY = [
  '@gild-ui/core',
  '@gild-ui/hooks',
  '@gild-ui/react-markdown',
  '@gild-ui/react-native',
  '@gild-ui/react-native-markdown',
  '@gild-ui/vue',
  '@gild-ui/vue-markdown',
] as const

/** The family's packages the app lists, each moved to the new version where it is, and each use of TransferList. */
const plan = (app: MigrationApp): Change[] => [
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
  ...app.listFiles().flatMap((path) => reportTransferList(path, app.readFile(path)!)),
]

export const step: MigrationStep = {
  id: 'gild-ui-0.2.0',
  from: { package: [REACT, ...FAMILY], range: '0.1.x' },
  to: { package: '@gild-ui/react', version: '0.2.0' },
  summary:
    'Gild UI 0.1 to 0.2: the packages of the family move together; the code is not edited, and each use of TransferList is listed.',
  followUp: `Then run your tests and look at the screens: an AppBar's size no longer reaches its layout, a TextInput keeps the placeholder and type of its inputProps, a ContextMenu calls onClose once, a ToggleButtonGroup right to left marks the selected button on its start edge, and in Vue a styled component with a shouldForwardProp filters a component too. What to check: ${docsLink('packages/cli/docs/command-line.md#what-to-check-once-the-app-runs-on-02')}`,
  plan,
}
