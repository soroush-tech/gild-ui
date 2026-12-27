// Gild UI 0.3.x to 0.4.0. A minor below 1.0.0 is breaking by semver, so the family moves together:
// an app on any of its packages at 0.3.x takes the step, the runner moves `@gild-ui/react` and the
// app's own package to `0.4.0` where the app lists them, and this step the other packages of the
// family, the command line among them, released with the family from 0.3.0 on. A step of a theme's
// `icon` is a length in px or rem, a step of its `letterSpacings` one in em or px, and one that is not
// is reported (scales.ts). The registry of the Next.js App Router is `@gild-ui/next` now, not
// `@gild-ui/react/next` (next.ts). The name of `useSwitchTheme` may be `'system'`, and a read of it
// that `'system'` breaks is reported (system.ts). A `Tab` given `secondaryAction`, which 0.4 took
// for a menu of rows, is reported (tab.ts), and so is the theme group `switch`, which 0.4 replaced with
// `control` (control.ts). `palette.default` reads as text in 0.4: a theme's own that
// does not is reported (palette.ts), and so is `color="default"` on Checkbox, Radio and Switch, which 0.3
// drew in `text.secondary` (defaultColor.ts). A theme on the other scheme's theme of Gild UI (a light
// theme on `darkTheme`) is given its own scheme's `control` and `palette.default` where it sets
// neither, and what cannot be written cleanly is reported (scheme.ts). A theme's `defaults.neutralColor`
// moves to the `defaultProps.color` of the controls that read it, and its own `control` loses `color`
// and, on `baseTheme`, takes its `paper` (themeGroups.ts). The rest of 0.4 joins this step as it lands
// (see README.md here).
import type { Change, MigrationApp, MigrationStep } from '#src/migrate/step'
import { rangeFor } from '#src/migrate/versions'
import { FAMILY } from '../gild-ui-0.3.0'
import { CLI_PACKAGE } from '../gild-ui-0.3.0/cli'
import { MCP_PACKAGE } from '../gild-ui-0.3.0/mcp'
import { planScales } from './scales'
import { planControl } from './control'
import { planDefaultColor } from './defaultColor'
import { planNext } from './next'
import { planPalette } from './palette'
import { planScheme } from './scheme'
import { planSystem } from './system'
import { planTab } from './tab'
import { planThemeGroups } from './themeGroups'

const VERSION = '0.4.0'
const REACT = '@gild-ui/react'

/** The packages the step moves besides `@gild-ui/react`: the family's, the MCP server (in the family from 0.4.0) and the command line. */
export const MOVED = [...FAMILY, MCP_PACKAGE, CLI_PACKAGE] as const

/** The packages of the family and the command line the app lists, each moved to the new version where it is, the steps of `icon` and `letterSpacings` left to a person, the imports of the Next.js registry moved to `@gild-ui/next`, the reads of the name of the switch that `'system'` breaks left to a person, each `Tab` given `secondaryAction` left to a person, the theme group `switch` left to a person, a theme's `palette.default` that does not read as text and `color="default"` on the selection controls left to a person, a theme's `defaults.neutralColor` moved to the controls' `defaultProps.color` and its `control` given its `paper` without `color`, and a theme on the other scheme's theme given its own scheme's neutrals, over the files as the rest leaves them. */
const plan = (app: MigrationApp): Change[] => {
  const changes: Change[] = [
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
    ...planScales(app),
    ...planNext(app),
    ...planSystem(app),
    ...planTab(app),
    ...planControl(app),
    ...planPalette(app),
    ...planDefaultColor(app),
  ]
  changes.push(...planThemeGroups(app, changes))
  return [...changes, ...planScheme(app, changes)]
}

export const step: MigrationStep = {
  id: 'gild-ui-0.4.0',
  from: { package: [REACT, ...FAMILY], range: '0.3.x' },
  to: { package: REACT, version: '0.4.0' },
  summary:
    "Gild UI 0.3 to 0.4: the packages of the family move together, the MCP server and the command line with them, a step of a theme's icon is a length in px or rem and one of its letter spacings in em or px, the registry of the Next.js App Router is imported from @gild-ui/next, the name of useSwitchTheme may be 'system', a Tab's actions are a menu of rows (contextMenuItems) in place of secondaryAction, the theme group switch is control, shared by Checkbox, Radio and Switch, and palette.default is a color that reads as text, which color=\"default\" of Checkbox, Radio and Switch draws, a theme on the other scheme's theme takes its own scheme's control and palette.default, defaults.neutralColor moves to the controls' defaultProps.color, and a theme's control loses color and, on baseTheme, takes its paper.",
  plan,
}
