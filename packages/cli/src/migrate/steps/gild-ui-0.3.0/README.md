# The step `gild-ui-0.3.0`

Moves an app from Gild UI 0.2.x to 0.3.0. 0.3.0 is a minor below 1.0.0, so the family moves
together. The MCP server of Gild UI moved with it: its package is `@gild-ui/mcp`, its bin
`gild-ui-mcp`, and the hosted server answers at the root of `https://mcp.gild-ui.soroush.design`.
The command line moved too: it is `@gild-ui/cli`, released with the family at its version
(`@soroush.design/cli` stays at 0.3.2), and its bin, `soroush-design`, is the same.
A theme writes its lengths with `px()` and `rem()` of the engine, re-exported by
`@gild-ui/core/theme` and the root of each platform's package, and the engine is given no
`lengthKeys` any more. A `Skeleton` is filled with `skeleton.base`, a token of the theme beside
`skeleton.highlight`, where it was a veil of `text.primary`; a theme that sets its `skeleton` in full
sets `base` too.

0.3 is still being written, and this step grows with it: each change of 0.3 that an app sees in its
own code joins the step in the commit that makes it, with its fixtures.

## Files

| File                              | What it holds                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `index.ts`                        | The `MigrationStep`: the packages it starts from and the moves of the family      |
| `mcp.ts`                          | The move of the MCP server: the dependency, the client settings, the reports      |
| `cli.ts`                          | The move of the command line: the dependency, the reports                         |
| `lengths.ts`                      | The lengths of the app's themes, written with `px()` and `rem()`; `configure`     |
| `skeleton.ts`                     | The `base` of the skeleton of a theme that sets its `skeleton` in full            |
| `fixtures/<name>/before`, `after` | An app on an earlier version and what migrate makes of it; `reports.json` is left |

## Where it starts

`from.package` is `@gild-ui/react` and the other packages of the family released at 0.2.x
(`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue`, `@gild-ui/vue-markdown`),
so an app of only one of them takes the step and is on its own package at 0.3.0 after it. An app on
0.1 or on `@soroush.tech/design-system` 2.x takes the steps before it first, in the same run.

## What it changes

- **package.json**: the runner sets `@gild-ui/react` and the app's own package to `0.3.0` where
  the app lists them, and the step every other package of the family it lists, each in the app's
  range style (`rangeFor` of `versions.ts`). `@soroush.design/mcp`
  and `@soroush.tech/mcp`, the former names of the MCP server, go, and `@gild-ui/mcp` takes the
  section of the first at `0.2.0` in the app's range style (`0.1.5` -> `0.2.0`, `~0.1.0` -> `~0.2.0`,
  `^` kept; anything else `^0.2.0`). An app that lists `@gild-ui/mcp` already only loses the former.
  `@soroush.design/cli` goes the same way: `@gild-ui/cli` takes its section at `0.3.0`, the family's
  version, in the app's range style (`0.3.2` -> `0.3.0`, `~0.2.0` -> `~0.3.0`, `^` kept; anything
  else `^0.3.0`), and an app that lists `@gild-ui/cli` already only loses the former.
- **The MCP client settings in the app's folder**, `.mcp.json` (Claude Code), `.cursor/mcp.json`
  and `.vscode/mcp.json`, read as JSON (comments and trailing commas allowed, as VS Code's are) and
  edited in place, nothing else of the file changed: a value that is a former address of the hosted
  server (`https://mcp.soroush.design/mcp`, with `http://` or without `/mcp`, and
  `https://mcp.gild-ui.soroush.design/mcp`) becomes `https://mcp.gild-ui.soroush.design`, and a value
  that is a former package (`@soroush.design/mcp`, `@soroush.tech/mcp`, with `@latest` or nothing
  after it) becomes `@gild-ui/mcp`.
- **The lengths of the app's themes**, in a source file (`.ts`, `.tsx`, `.js`, ...) that imports a
  theme function of Gild UI: `createTheme` or `defineThemes` of `@gild-ui/core/theme`, or
  `defineTheme` of a platform's `engine` entry. In a theme written as a literal object in the call
  (each theme of `defineThemes` too), a length written as text in px or rem (`'10px'`, `` `8px` ``,
  `'1.5rem'`) and `'0'` become `px(10)`, `px(8)`, `rem(1.5)` and `px(0)`, under `space`, `radii`,
  `borderWidths`, `fontSizes`, `icon`, `avatar`, `letterSpacings`, `breakpoints`, `blur` and the
  lengths of `layout` (a panel's `width` and `railWidth`, `maxWidth`, the bars' `top` and `bottom`; a
  number there is a step of `space`, left as it is). The helpers are imported beside the theme function:
  into the file's import of `@gild-ui/core/theme`, or of the platform's root for `defineTheme`, else in
  an import of their own after the file's imports, in its quotes and semicolons. A helper the file
  imports from Gild UI already, under any name, is used as it is. The looks of the components (the
  second argument of `defineThemes`) are not read.
- **`configure`** of a platform's `engine` entry: `lengthKeys` and `timeKeys` go from a literal
  options object, on their own line with it or with their comma.
- **The skeleton of the app's themes**, in a source file that imports `createTheme` or `defineThemes`
  of `@gild-ui/core/theme`: a theme that sets its `skeleton` in full - the overrides of
  `createTheme(baseTheme, { ... })`, or a theme of `defineThemes` written as a literal object - and
  writes it as an object with no `base` gets `base` first in it, Gild UI's own neutral fill: `'#1A1A1A1C'`
  (`skeleton.base` of `lightTheme`, `alpha('#1A1A1A', 0.11)`) in a light theme, `'#F2F2F21C'` (of
  `darkTheme`, `alpha('#F2F2F2', 0.11)`) in a dark one, in the file's quotes, on a line of its own when
  the object has its keys on lines. A theme is light or dark by its `colorScheme` (`'light'`,
  `'dark'`), else by its entry of `defineThemes` (`light`, `dark`), else by the name of the variable it
  initializes when the name says one of them alone (`brandDark`, `BRAND_LIGHT`). The colour of the text
  is never copied. A theme on `lightTheme` or `darkTheme`, a skeleton that takes theirs
  (`darkTheme.skeleton`, `...lightTheme.skeleton`) and a skeleton with a `base` are left as they are,
  but for a theme on one of them whose own `colorScheme` is the other scheme
  (`createTheme(darkTheme, { colorScheme: 'light', ... })`, as the first step writes a light theme of
  `@soroush.tech/design-system` 2.x): it would take a fill for the other scheme's surfaces, so where it
  sets `skeleton` as an object with no `base` and no spread, the `base` of its own scheme goes first in it.

## What it reports

- `MCP-001`: a former address of the hosted server that the step does not rewrite: inside a longer
  value of the settings (`--url=https://mcp.soroush.design/mcp`), in a script of package.json, or on
  a line of any other file of the app (a README, a source file).
- `MCP-002`: a former package or the former bin (`soroush-mcp`) that the step does not rewrite: a
  value of the settings pinned to a version (`@soroush.design/mcp@0.1.5`, which `@gild-ui/mcp` does
  not have), the bin as a command, a script of package.json (the runner changes package.json only
  through dependencies), an import of `createMcpServer`, or a line of any other file.
- `CLI-001`: a script of package.json or a line of another file that names `@soroush.design/cli`
  (`npx @soroush.design/cli migrate`, `@soroush.design/cli@0.3.2`): write `@gild-ui/cli` in its place.
  The bin `soroush-design` is not reported, as it is the same, nor the first line of a file `init` wrote
  under the former package (`// Set up by Gild UI (@soroush.design/cli init).`, `FORMER_CLI_MARKER` of
  `src/templates/templates.ts`), by which `init` still knows the file: only the rest of that line is read.
- `LEN-001`: a length of a theme the step does not rewrite: computed (`` `${step * 2}px` ``, a
  variable, a call), a spread into a scale from elsewhere than Gild UI's own themes, a scale or an
  override that is not written in the call (`createTheme(lightTheme, overrides)`), or a length whose
  helper's name the file binds to something else.
- `LEN-002`: a length in a unit a phone does not read (`em` outside `letterSpacings`, `vw`, `calc()`,
  `min()`, ...).
- `LEN-003`: a bare number under `space`, `radii`, `borderWidths` or `fontSizes`, once for the scale:
  the engine gives it px on the web through its deprecated key list, and warns about it in development.
- `SKEL-001`: a theme that sets its `skeleton` in full with no `base` the step does not write: one it
  cannot tell light or dark, a `skeleton` not written in the call or that takes keys from a spread, the
  overrides of `createTheme(baseTheme, overrides)` not written in the call, or a theme on `baseTheme`
  that takes its `skeleton` from a spread. Give it a neutral colour that shows on the theme's surfaces.
- `PARSE`: a settings file that does not read as JSON, or a source file with a theme function that
  does not parse, left as it is.

Lockfiles are not read: the install writes them again. Each message ends with the section of the
command line docs that says what changed.

## Fixtures

`family` is a React app with markdown, the hooks and every shape of the MCP move: the three settings
files, a script, a README and an import; the command line pinned exactly, with a script and a README
line that run it by its former package, and a file that starts with the marker `init` wrote under it
(not reported); with a theme file and a `configure` given `lengthKeys`.
`theme` is an app of React Hybrid with every shape of the lengths: `defineThemes` of literal themes,
an import of several lines, a helper imported already, `defineTheme` of the platform's engine, a name
taken, the options of `configure`, a file that does not parse, and each report. `skeleton` is a React
app with themes on `baseTheme` that set the skeleton's highlight alone: light and dark by a variable's
name and by `colorScheme`, a length rewritten in the same file, a theme on `lightTheme`, a skeleton
taken from `darkTheme`, a light theme on `darkTheme` by its `colorScheme` (given the light fill) and a
dark one (left), and the two reports of `print.ts`; `tsconfig.after.json` type-checks its themes
after the step. `hybrid-only` lists `@gild-ui/react-hybrid` and the core with
`@soroush.tech/mcp` at a `~` range, and a `.mcp.json` that does not parse. `from-0.1` is an app on
0.1 with the command line at a `^` range, and `from-2x` one on `@soroush.tech/design-system` 2.x with
the command line at a `~` range and a script that runs its bin: one run takes the steps from there to
0.3.0 in order, and `reports.json` names each report's step. `step.test.ts` runs migrate's plan over
each `before`, compares the files and the reports with `after` and `reports.json`, and moves a copy
through the runner twice: the second run changes nothing. After a change of the step,
`UPDATE_FIXTURES=1 pnpm vitest run` writes `after` and `reports.json`: read the diff.
