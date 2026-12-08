// Gild UI 0.1.x to 0.2.0. Nothing an app writes changes: the props, the entry points and the theme
// are the same, and what is new (the Vue and React Native components, `@gild-ui/shared` bundled into
// each package) needs no edit. A minor below 1.0.0 is breaking by semver, so the family moves
// together: the runner puts `@gild-ui/react` on `^0.2.0`, and this step the other packages of the
// family the app lists, which share its version.
import type { Change, MigrationApp, MigrationStep } from '../../step'

const VERSION = '0.2.0'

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

/** The family's packages the app lists, each moved to the new version where it is. */
const plan = ({ packageJson }: MigrationApp): Change[] =>
  FAMILY.filter(
    (name) =>
      packageJson.dependencies?.[name] !== undefined ||
      packageJson.devDependencies?.[name] !== undefined
  ).map((name) => ({ kind: 'dependency', action: 'update', name, range: `^${VERSION}` }))

export const step: MigrationStep = {
  id: 'gild-ui-0.2.0',
  from: { package: '@gild-ui/react', range: '0.1.x' },
  to: { package: '@gild-ui/react', version: '0.2.0' },
  summary:
    'Gild UI 0.1 to 0.2: the packages of the family move together; nothing in the code changes.',
  plan,
}
