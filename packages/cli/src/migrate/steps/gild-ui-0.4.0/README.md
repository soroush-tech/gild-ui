# The step `gild-ui-0.4.0`

Moves an app from Gild UI 0.3.x to 0.4.0. 0.4.0 is a minor below 1.0.0, so the family moves
together, and the MCP server and the command line with it (the server joins the family at 0.4.0): `@gild-ui/cli` is released with the family at its version
from 0.3.0 on.

0.4 is still being written, and this step grows with it: each change of 0.4 that an app sees in its
own code joins the step in the commit that makes it, with its fixtures.

## Files

| File                              | What it holds                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `index.ts`                        | The `MigrationStep`: the packages it starts from and the moves of the family      |
| `scales.ts`                       | The steps of a theme's `icon` and `letterSpacings` not in their units, reported   |
| `next.ts`                         | The imports of `@gild-ui/react/next` moved to `@gild-ui/next`, the package added  |
| `system.ts`                       | The reads of the name of `useSwitchTheme` and the selectors `'system'` breaks     |
| `tab.ts`                          | The places that give a `Tab` `secondaryAction`, which 0.4 took for a menu         |
| `control.ts`                      | The theme group `switch`, which 0.4 replaced with `control`                       |
| `palette.ts`                      | A theme's own `palette.default` that does not read as text on its surfaces        |
| `defaultColor.ts`                 | `color="default"` on Checkbox, Radio and Switch, `text.secondary` in 0.3          |
| `scheme.ts`                       | A theme on the other scheme's Gild theme: its own neutrals written, or reported   |
| `baseScheme.ts`                   | The scheme of a theme of the app another is built on, for `scheme.ts`             |
| `themeGroups.ts`                  | `defaults.neutralColor` moved to `components`; `control`'s `color` and `paper`    |
| `fixtures/<name>/before`, `after` | An app on an earlier version and what migrate makes of it; `reports.json` is left |

## Where it starts

`from.package` is `@gild-ui/react` and the other packages of the family released at 0.3.x
(`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue`, `@gild-ui/vue-markdown`,
the list of the step `gild-ui-0.3.0`), so an app of only one of them takes the step and is on its own
package at 0.4.0 after it. An app on 0.2, 0.1 or `@soroush.tech/design-system` 2.x takes the steps
before it first, in the same run. `@gild-ui/cli` is not a package an app is on: an app that lists it
alone is not moved.

## What it changes

- **package.json**: the runner sets `@gild-ui/react` and the app's own package to `0.4.0` where
  the app lists them, and the step every other package of the family it lists and `@gild-ui/cli`,
  each in the app's range style (`rangeFor` of `versions.ts`: `0.3.0` -> `0.4.0`, `~0.3.1` ->
  `~0.4.0`, `^` kept). An app that took the step `gild-ui-0.3.0` in the same run has `@gild-ui/cli`
  at `0.3.0` from it, in place of `@soroush.design/cli`, and this step moves it on.
- **Sources**: every place a source file names the module `@gild-ui/react/next` - an `import`, an
  `export ... from`, a dynamic `import()`, a `require()` or `require.resolve()`, a test's `vi.mock()`,
  `jest.mock()` and their kin, a type's `import()`, `import x = require()` and `declare module` - names
  `@gild-ui/next` instead, in the quote the file wrote. 0.4 moved the registry of the Next.js App Router
  out of `@gild-ui/react` into a package of its own, released with the family at its version.
- **package.json**: when the step rewrote one of those, it adds `@gild-ui/next` at `0.4.0`, in the
  section and range style of `@gild-ui/react` (`rangeFor`: `^0.3.0` -> `^0.4.0`, `0.3.0` -> `0.4.0`),
  unless the app lists it already.
- **Themes on the other scheme's theme**: a theme built on `lightTheme` or `darkTheme` that is the other
  scheme takes that theme's `control` and `palette.default`, which 0.4 made for its own
  surfaces: a light theme on `darkTheme` draws the label of a Switch in `#B8B8B8`, 1.9:1 on its page,
  where 0.3 drew it in the theme's `text.secondary`. The theme is the other scheme by its own
  `colorScheme`, a string (as the step `gild-ui-0.3.0` reads it for the skeleton), else by its own
  `text` or `background` taken from the other theme (`text: lightTheme.text`, or spread in its own
  object). In a literal theme given to `createTheme`, `defineThemes` or a platform's `defineTheme`, on
  `lightTheme` or `darkTheme` (`createTheme`'s first argument, or a spread of it), the step writes what
  the theme does not set itself: `control: lightTheme.control` (`darkTheme`'s in a
  dark theme), and `palette: { default: lightTheme.palette.default }` where the theme sets no `palette`,
  which `createTheme` merges into its base's. Both are written first in the theme, or after the theme of
  Gild UI it spreads, on lines of their own where the theme has its keys on lines, and the theme of the
  scheme is imported from `@gild-ui/core/theme` where the file does not import it. Both are a property
  the theme lacks, so nothing it wrote changes, and the scheme's own neutral is the one answer the themes
  of Gild UI give. Each report of
  the step in a file it edits moves to the line of the edited text.

- **`defaults.neutralColor`**: 0.4 took it out, and Checkbox, Radio, Switch, ToggleButton and
  ToggleButtonGroup are `'default'` unless given a `color`, which a theme sets with
  `components.<Name>.defaultProps.color`. In a literal theme given to `createTheme` or `defineThemes` of
  `@gild-ui/core/theme`, or to `defineTheme` of a platform's `/engine` (the themes of `ICON-001`), the
  step moves its value, as written, to the `defaultProps.color` of the five: in a `components` it writes
  first in the theme where the theme has none, or as the first entries of the theme's own literal
  `components` where it names none of the five. `neutralColor` leaves `defaults`, and `defaults` the theme
  when it held nothing else. What it cannot merge cleanly is reported (`NEUTRAL-001`).
- **`control`**: 0.4 took `color` out of the group, and nothing reads it: the step takes it out of a
  theme's own literal `control`. And a theme on `baseTheme` sets `paper`, the background of every form
  input: where the theme's own `control` has none (and no spread, which may hold it), the step writes
  `paper` last in it, with the value of the theme's own `background.paper`, as written, when the theme
  sets one in its own literal `background`, and reports it otherwise (`PAPER-001`). A theme on
  `lightTheme` or `darkTheme` takes their `paper`; the `control: lightTheme.control` that `SCHEME-001`
  writes carries it.

## What it leaves

`@gild-ui/shared` and `@gild-ui/react-core`, new in 0.4.0, are dependencies of the platform packages,
installed with them: an app neither lists nor imports either, and every name it imports stays where it
was (`@gild-ui/react/Typography`, `@gild-ui/react-native/Typography`), so the step adds no package and
rewrites no import for them.

What 0.4 changes in how the controls look, with no change to an app's code, is not migrated and not
reported: the `light` and `dark` of the palettes of `lightTheme` and `darkTheme`, their `control`, the
smaller inside and outside Switch and its `shape`, the track of a RangeInput, a LinearProgress and a
CircularProgress in `control.track`, the inputs on `control.paper`, and the Switch that mirrors right to
left.

## What it reports

- **`ICON-001`**: a step of a theme's `icon` that is not a length in px or rem. 0.4 types a step of
  `icon` as `` `${number}px` `` or `` `${number}rem` `` (what `px()` and `rem()` write), which a phone
  reads as a number. In a literal theme given to `createTheme` or `defineThemes` of
  `@gild-ui/core/theme`, or to `defineTheme` of a platform's `/engine`, a step in another unit, a value
  the browser computes, a bare number, or a value computed in the app (a variable, a call that is not
  Gild UI's, a template with a value in it, a spread from elsewhere than Gild UI) is reported: only a
  person knows the length meant. So is a call of a unit helper of Gild UI in another unit, by any local
  name: `em()` of `@gild-ui/core/theme`, and `ms()` of a platform's root or `@gild-ui/react/css`. A step
  in px or rem as text, a call of `px()` or `rem()` and a value of Gild UI's themes
  (`...lightTheme.icon`) are taken. The step `gild-ui-0.3.0` wrote px and rem text with the
  helpers already, and left any other unit to the web.
- **`LSP-001`**: a step of a theme's `letterSpacings` that is not a length in em or px. 0.4 types a
  step of `letterSpacings` as `` `${number}em` `` or `` `${number}px` `` (what `em()` and `px()` write), which a
  phone reads against the size of the text (UmberStyle 0.22), or as a number; it took any text. The same
  themes are read as for `ICON-001`, and the same shapes are taken and reported: a keyword (`'normal'`),
  another unit (`'0.1rem'`, or `rem(0.1)`, a call of the helper of `@gild-ui/core/theme`, a platform's
  root or `@gild-ui/react/css` by any local name, which the step `gild-ui-0.3.0` wrote for `'0.1rem'`), a
  bare number or a value computed in the app is reported. A step in em or px as text (`'0.06em'`) or
  written with `em()` or `px()` is taken as it is: the web reads it as before, and a phone reads it as
  it reads `em()`.
- **`NEXT-001`**: `@gild-ui/react/next` in code anywhere else - a string in a setting
  (`optimizePackageImports`), a path below the entry, a template with a value in it, a call that is not
  one of the above: only a person knows whether it names the registry's module. The step adds no package
  for it alone.
- **`SWITCH-001`**: a read of the name `useSwitchTheme` returns (imported from any package of Gild UI,
  as `[name]`, `[name = ...]`, a pair read as `pair[0]`, or Vue's ref read as `name.value`) where
  `'system'` breaks it. 0.4 (UmberStyle 0.23) names `'system'` while the switch follows the system's
  colour scheme, and the type of the name and of `setTheme`'s argument include it. In TypeScript a theme
  read by the name (`themes[name ?? 'light']`, through `!`, `??`, `||` and `satisfies`) and a switch over
  it with no case for `'system'` that returns or throws for each case, or whose default reads the name
  (a check that every name is covered), no longer type-check: each is reported. A cast
  (`themes[name as Name]`) type-checks and runs as before in an app that does not follow the system, and
  is left; so is JavaScript there. In an app that follows the system - `defaultTheme` set to `'system'`
  anywhere: an attribute of a provider, `ThemeScript` or a wrapper of the app's own, a property, a
  parameter's default, or `default-theme="system"` in a Vue template - 0.3 gave the theme the system
  picked and 0.4 gives `'system'` until a theme is chosen, so every read of the name is reported, but the
  name given back to `setTheme` and a comparison with `undefined` or `null`. A function inside that
  declares a variable of the same name is not read. One report a line.
- **`SWITCH-002`**: in an app that follows the system, each line of a stylesheet (`.css`, `.scss`,
  `.sass`, `.less`, `.styl`, `.pcss`, its comments left out) and each string of a source file that holds
  `[data-theme`: under a `'system'` default 0.4 writes nothing on `<html>` while nothing is chosen (0.3
  wrote the theme the system picked), so such a selector matches nothing then.
- **`TAB-001`**: a `Tab` of `@gild-ui/react`, `@gild-ui/react-native`, `@gild-ui/react-hybrid` or
  `@gild-ui/vue` (a package's root or its `/Tabs` entry, by any local name) given `secondaryAction`: the
  attribute of an element, the slot of a Vue template (`#secondaryAction`, `v-slot:secondary-action`, in
  a tag of the tab, a tag that closes itself having none) and the slot of Vue's `h()`
  (`h(Tab, props, { secondaryAction })`). 0.4 took the prop for a menu of rows its row draws outside the `tablist`
  (`contextMenuItems`, `contextMenuLabel`): moving a control's rows into data needs a person, so nothing is
  edited. `MenuItem`'s `secondaryAction` is no `Tab`'s, and stays.
- **`SEL-001`**: the theme group `switch`, which 0.4 replaced with `control` (`{ track, thumb, paper }`),
  one group for Checkbox, Radio and Switch, which draw from it off or unchecked and from the palette on or
  checked, and for the form inputs: a `switch` group of a literal theme given to `createTheme` or
  `defineThemes` of `@gild-ui/core/theme`, or to `defineTheme` of a platform's `/engine` (the same themes
  as for `ICON-001`); a read of `.switch.thumb`; and the type `ThemeSwitch` imported from
  `@gild-ui/core/theme` or declared in its `declare module`. A theme on `lightTheme` or `darkTheme` only
  renames the group, but one on `baseTheme` must set `track` and `paper` as well, which only a person can choose, and
  a read of `.switch.thumb` is not always a theme's: nothing is edited. The message names the group's
  keys and what `track`, the track of a switch that is off, the line of an unchecked checkbox and radio and the unfilled track of a RangeInput, LinearProgress and CircularProgress, must hold: 3:1 on every surface, the thumb 3:1 on it; and `paper`, the background of the form
  inputs. A `switch` statement, a key of an object
  that is no theme, and an interface `ThemeSwitch` of the app's own stay.
- **`PAL-001`**: a theme's own `palette.default.main` that does not read as text. 0.4 made
  `palette.default` a color that reads as text - a component whose color is `'default'` (given, or the
  theme's `defaults.color`) draws its text and icons in it: an outlined or a text Button, a MenuItem, the
  value of a field, a selected Tab, and a checked Checkbox, Radio or Switch, `default` unless given a color - and a theme that sets its own keeps it, so the surface tone of 0.3 (`#C4C4C4` on a light page) reads
  at 1.5:1. In the same themes as for `ICON-001`, a `main` written as a hex color is measured with
  `contrastRatio` of `@gild-ui/core/utils` on the theme's `background.default` and `background.paper`: the
  theme's own where it writes them as opaque hex colors, else those of the `lightTheme` or `darkTheme` it is
  built on (`createTheme`'s first argument, or `background: lightTheme.background`, as a value or spread).
  One under 4.5:1 is reported with each ratio; one whose surfaces are neither (`baseTheme` with surfaces of
  the app's own, a theme of `defineThemes` written in place) is reported as not measured, and so is a
  `main` that is no hex color (a variable, a call, a name). The message gives
  the fix: a neutral darker than the surfaces in a light theme and lighter in a dark one, with a
  `contrastText` that reads on it (`lightTheme` takes `#545454` and `#F2F2F2`, `darkTheme` `#B8B8B8` and
  `#1A1A1A`). A theme with no `palette.default` of its own, a `main` that reads, one that is no hex color
  or a value of the app's own, and the other colors of the palette stay. Only a person picks a color:
  nothing is edited.
- **`CTRL-001`**: a `Checkbox`, `Radio` or `Switch` of `@gild-ui/react`, `@gild-ui/react-native`,
  `@gild-ui/react-hybrid` or `@gild-ui/vue` (a package's root or the control's own entry, by any local
  name) given `color="default"`: the attribute of an element (`color="default"`, `color={'default'}`) and
  of a tag of a Vue template (`color="default"`, `:color="'default'"`). 0.4 draws it in `palette.default`,
  as any palette color, where 0.3 drew it in `text.secondary`: checked or on in `palette.default`, and unchecked or off in `control.track` and `control.thumb`; the message says
  so, and that `default` is the color when none is given. Which look the app wants only a person knows:
  nothing is edited. Another color, a value of the app's own, and another
  component's `color="default"` stay.
- **`SCHEME-001`**: what the step cannot write cleanly in such a theme, one report a group, with the
  reason and the fix - `control: lightTheme.control`, and `palette.default` of `lightTheme` beside the theme's own
  palette. The reasons: a spread of the app's own in the theme, which may set the group; a `palette` of
  its own with no `default` (by name, or as the palette of the theme of its scheme, `lightTheme.palette`
  as a value or spread), where an insert would edit what the app wrote; a group `switch`, which becomes
  its `control` (`SEL-001`) and would clash with a new one; a file whose code names `lightTheme`
  itself, so the step cannot import it. A theme of its own scheme, one that sets `control` and
  `palette.default` itself, and one on `baseTheme` stay. A theme on a theme of the app's own is
  reported, never edited, where its own `colorScheme` literal is not the scheme of its base and it does
  not set a group (a group `switch` counts as its `control`; `palette.default` as for a theme on
  `lightTheme`): the dark theme of a chain, `createTheme(light, { colorScheme: 'dark' })`, takes the
  light neutrals of `light`, which the step may just have written. Its base is `createTheme`'s first
  argument, else the theme it spreads, and must be a name: a `const` of the file's top level, or a name
  it imports from a file of the app by a relative path (`resolveRelative` of the step `gild-ui-0.1.0`),
  exported there as `export const` or `export { local as name }`. `baseScheme.ts` follows it, through
  every file of the app on the way, to a `colorScheme` literal (the last override of `createTheme` that
  says one) or to `lightTheme` or `darkTheme`. The message names both schemes, how the base's is known
  and the fix of the theme's own scheme (`control: darkTheme.control`,
  `palette: { ...its palette, default: darkTheme.palette.default }`). A base it cannot follow - a call,
  a module of a package or an alias, a file that is not there or does not parse, a name it does not
  export, a `colorScheme` that is not a literal or that a spread may set, a cycle - and a theme with a
  spread of its own besides its base, which may set the groups, have no report.
- **`NEUTRAL-001`**: a theme's `defaults.neutralColor` that the step cannot move, as its `components`
  names one of the five already, has a spread, or is no literal: the message gives the entries to merge,
  `components: { Checkbox: { defaultProps: { color: ... } }, ... }`, and says to take `neutralColor` out.
- **`PAPER-001`**: a theme on `baseTheme` whose own `control` has no `paper` and no spread, where the
  theme sets no `background.paper` in its own literal `background` (surfaces kept elsewhere): the message
  says to add `paper` to `control`, the theme's paper as a rule.
- **`PARSE`**: a source file that names Gild UI and `icon` or `letterSpacings`, `@gild-ui/react/next`,
  `useSwitchTheme` and Gild UI, a `Tab`'s `secondaryAction`, the theme group `switch` and Gild UI, a
  `palette` and Gild UI, or `color` and `default` and Gild UI, or `@gild-ui/core/theme` and `lightTheme` or `darkTheme`, or Gild UI and `neutralColor` or `control`,
  and does not parse.

## Fixtures

`family` is a React app on 0.3.0 with markdown, the hooks and the command line, in each range style:
the core and the command line pinned exactly, the markdown package at a `~` range, a script that runs
`npx @gild-ui/cli`, which is the command line's name already, and `@gild-ui/mcp`, which joins the
family at 0.4.0 and moves with it. `from-0.1` is an app on 0.1 with the command line at a `^` range, and `from-2x`
one on `@soroush.tech/design-system` 2.x with the command line at a `~` range and a script that runs
its bin, the `before` of the fixtures of the same names of `gild-ui-0.3.0`: one run takes the steps
from there to 0.4.0 in order, and `reports.json` names each report's step. `icon` is an app on 0.3
with every shape of a step of `icon`: taken, in another unit, computed, a bare number, and a theme of
React Hybrid's `defineTheme` given its sizes by name. `letter-spacings` is a React Native app on 0.3
with steps of `letterSpacings` taken (em and px text, `px()`, `em()`, the base's own) and reported (a
keyword, rem as text and as `rem()`, a value by name). `next` is a Next.js app on 0.3 at `~` ranges
whose root layout, a test's mock and a module of its own (a re-export, a type's `import()`, a dynamic
import, in double quotes) name `@gild-ui/react/next`, and whose `next.config.ts` lists it in
`optimizePackageImports`, which is reported; `next.test.ts` holds every other shape. `switch-name` is
an app on 0.3 that reads a theme by the name of `useSwitchTheme` and switches over it (reported), and
compares, casts and gives it back to `setTheme` (left); `follows-system` one whose provider and
`ThemeScript` follow the system, with a comparison of the name and a selector on `data-theme` in a
stylesheet and in a style object; `system.test.ts` holds every other shape. `tab-menu` is an app of React
and Vue whose tabs are given `secondaryAction` as an attribute, in a template (both spellings, past a
comment) and in a render function, beside a `MenuItem`'s own `secondaryAction`, which stays;
`tab.test.ts` holds every other shape. `selection-control` is an app whose themes set the group `switch`
(on `lightTheme`, and on `baseTheme` in `defineThemes`), a hook that reads `theme.switch.thumb` beside a
`switch` statement of its own, and a declaration file that imports and augments `ThemeSwitch`;
`control.test.ts` holds every other shape. `pal-neutral` is an app whose themes on `lightTheme`
and `darkTheme` keep the neutral of 0.3 (reported), beside a neutral that reads and a theme with none of
its own (left), and a theme on `baseTheme` with surfaces of its own (reported as not measured);
`palette.test.ts` holds every other shape. `ctrl-default-color` is an app of React and Vue whose
checkboxes, radios and switches are given `color="default"` (as text, in braces and bound in a template)
beside other colors, which stay; `defaultColor.test.ts` holds every other shape. `scheme-neutrals` is an
app whose light theme on `darkTheme` takes `lightTheme`'s surfaces and text (the design studio's) and is
given both groups, whose dark theme on `lightTheme`, known by its text, is given its selection controls and
reported for the neutral its own `palette` lacks, beside a theme that sets both and a light theme on
`lightTheme` (left), and a file that imports `darkTheme` alone, to which `lightTheme` is added; the light
theme of `from-2x` is given both too. `scheme-chain` is the studio's chain: a light theme on
`darkTheme` (given both groups) in one file and a dark theme on it in another, which imports it
(reported, both groups), the same chain in one file, beside a chain of one scheme, a dark theme on the
light one that sets both groups, and bases the step cannot follow (a call, an alias, a missing file),
left; `scheme.test.ts` and `baseScheme.test.ts` hold every other shape. `theme-groups` has a theme's
`defaults.neutralColor` moved into a `components` the step writes, into its own `components`, and
reported where its `components` sets a Switch; a theme on `baseTheme` whose `control` loses `color` and
takes its `background.paper`, one whose surfaces are elsewhere (reported), and one on `lightTheme` whose
`control` only loses `color`; `themeGroups.test.ts` holds every other shape. `step.test.ts` runs
migrate's plan over each `before`, compares the files and the reports with `after` and
`reports.json`, and moves a copy through the runner twice: the second run changes nothing. The
fixtures of `gild-ui-0.3.0` stop at 0.3.0, and those of this step at 0.4.0: the step `gild-ui-0.5.0`
has fixtures of its own that take this one on the way. After a change of the step, `UPDATE_FIXTURES=1 pnpm vitest
run` writes `after` and `reports.json`: read the diff.
