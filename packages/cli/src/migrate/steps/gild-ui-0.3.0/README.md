# The step `gild-ui-0.3.0`

Moves an app from Gild UI 0.2.x to 0.3.0. 0.3.0 is a minor below 1.0.0, so the family moves
together. The MCP server of Gild UI moved with it: its package is `@gild-ui/mcp`, its bin
`gild-ui-mcp`, and the hosted server answers at the root of `https://mcp.gild-ui.soroush.design`.

0.3 is still being written, and this step grows with it: each change of 0.3 that an app sees in its
own code joins the step in the commit that makes it, with its fixtures. Still to come: the theme's
lengths as `px()` and `rem()`, the removal of `lengthKeys`, and the command line's own move to
`@gild-ui/cli`.

## Files

| File                              | What it holds                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `index.ts`                        | The `MigrationStep`: the packages it starts from and the moves of the family      |
| `mcp.ts`                          | The move of the MCP server: the dependency, the client settings, the reports      |
| `fixtures/<name>/before`, `after` | An app on an earlier version and what migrate makes of it; `reports.json` is left |

## Where it starts

`from.package` is `@gild-ui/react` and the other packages of the family released at 0.2.x
(`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue`, `@gild-ui/vue-markdown`),
so an app of only one of them takes the step and is on its own package at 0.3.0 after it. An app on
0.1 or on `@soroush.tech/design-system` 2.x takes the steps before it first, in the same run.

## What it changes

- **package.json**: the runner sets `@gild-ui/react` and the app's own package to `^0.3.0` where
  the app lists them, and the step every other package of the family it lists. `@soroush.design/mcp`
  and `@soroush.tech/mcp`, the former names of the MCP server, go, and `@gild-ui/mcp` takes the
  section of the first at `0.2.0` in the app's range style (`0.1.5` -> `0.2.0`, `~0.1.0` -> `~0.2.0`,
  `^` kept; anything else `^0.2.0`). An app that lists `@gild-ui/mcp` already only loses the former.
- **The MCP client settings in the app's folder**, `.mcp.json` (Claude Code), `.cursor/mcp.json`
  and `.vscode/mcp.json`, read as JSON (comments and trailing commas allowed, as VS Code's are) and
  edited in place, nothing else of the file changed: a value that is a former address of the hosted
  server (`https://mcp.soroush.design/mcp`, with `http://` or without `/mcp`, and
  `https://mcp.gild-ui.soroush.design/mcp`) becomes `https://mcp.gild-ui.soroush.design`, and a value
  that is a former package (`@soroush.design/mcp`, `@soroush.tech/mcp`, with `@latest` or nothing
  after it) becomes `@gild-ui/mcp`.

## What it reports

- `MCP-001`: a former address of the hosted server that the step does not rewrite: inside a longer
  value of the settings (`--url=https://mcp.soroush.design/mcp`), in a script of package.json, or on
  a line of any other file of the app (a README, a source file).
- `MCP-002`: a former package or the former bin (`soroush-mcp`) that the step does not rewrite: a
  value of the settings pinned to a version (`@soroush.design/mcp@0.1.5`, which `@gild-ui/mcp` does
  not have), the bin as a command, a script of package.json (the runner changes package.json only
  through dependencies), an import of `createMcpServer`, or a line of any other file.
- `PARSE`: a settings file that does not read as JSON, left as it is.

Lockfiles are not read: the install writes them again. Each message ends with the section of the
command line docs that says what changed.

## Fixtures

`family` is a React app with markdown, the hooks and every shape of the MCP move: the three settings
files, a script, a README and an import. `hybrid-only` lists `@gild-ui/react-hybrid` and the core with
`@soroush.tech/mcp` at a `~` range, and a `.mcp.json` that does not parse. `from-0.1` is an app on
0.1, and `from-2x` one on `@soroush.tech/design-system` 2.x: one run takes the steps from there to
0.3.0 in order, and `reports.json` names each report's step. `step.test.ts` runs migrate's plan over
each `before`, compares the files and the reports with `after` and `reports.json`, and moves a copy
through the runner twice: the second run changes nothing. After a change of the step,
`UPDATE_FIXTURES=1 pnpm vitest run` writes `after` and `reports.json`: read the diff.
