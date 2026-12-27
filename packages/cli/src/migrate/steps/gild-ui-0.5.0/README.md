# The step `gild-ui-0.5.0`

Moves an app from Gild UI 0.4.x to 0.5.0. 0.5.0 is a minor below 1.0.0, so the family moves
together, and `@gild-ui/next`, the MCP server and the command line with it: each is released with the
family at its version.

0.5 is still being written, and this step grows with it: each change of 0.5 that an app sees in its
own code joins the step in the commit that makes it, with its fixtures.

## Files

| File                              | What it holds                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `index.ts`                        | The `MigrationStep`: the packages it starts from and the moves of the family      |
| `styleCache.ts`                   | The reads of members only `UmberCache` has on `styleCache`, reported              |
| `fixtures/<name>/before`, `after` | An app on an earlier version and what migrate makes of it; `reports.json` is left |

## Where it starts

`from.package` is `@gild-ui/react` and the other packages of the family an app is on at 0.4.x
(`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue`, `@gild-ui/vue-markdown`,
the list of the step `gild-ui-0.3.0`), so an app of only one of them takes the step and is on its own
package at 0.5.0 after it. An app on 0.3, 0.2, 0.1 or `@soroush.tech/design-system` 2.x takes the
steps before it first, in the same run. `@gild-ui/next`, `@gild-ui/mcp` and `@gild-ui/cli` are not
packages an app is on: an app that lists one of them alone is not moved.

## What it changes

- **package.json**: the runner sets `@gild-ui/react` and the app's own package to `0.5.0` where the
  app lists them, and the step every other package of the family it lists, `@gild-ui/next`,
  `@gild-ui/mcp` and `@gild-ui/cli`, each in the app's range style (`rangeFor` of `versions.ts`:
  `0.4.0` -> `0.5.0`, `~0.4.1` -> `~0.5.0`, `^` kept). An app that took the step `gild-ui-0.4.0` in the
  same run has `@gild-ui/next` from it when it imported `@gild-ui/react/next`, and this step moves it on.

## What it leaves

`styleCache` of `@gild-ui/react/engine` and `@gild-ui/vue/engine` is a live binding in 0.5: with
`compiled()` of the compiler among the plugins of `configure`, it is the cache the engine makes, set by
`configure`. An app of 0.4 has no `compiled()`, so its `styleCache` is the library's own cache, as
before; a module that copies `styleCache` before `configure` runs keeps the first only once the app
adds `compiled()`, which is new in 0.5. The step reports no copy.

The new entries of 0.5 (`@gild-ui/react/vite`, `@gild-ui/react/compiled`, `@gild-ui/vue/vite`,
`@gild-ui/vue/compiled`, `@gild-ui/core/syntax`) are for an app to take up, not a change to its code,
and `ThemeSyntax` is still exported by each markdown package: the step adds and rewrites nothing for
them. What 0.5 changes with no change to an app's code (the UmberStyle version) is not migrated and not
reported.

## What it reports

- **`CACHE-001`**: a read of a member of `UmberCache` that the engine's `Cache` does not have, on
  `styleCache`: `key`, `compat`, `inserted`, `sheet` and `insert`, and `registered` read by class name
  (`styleCache.registered[name]`; the engine's `registered` is a map, read with `get` and `has`). 0.5
  types `styleCache` as the engine's `Cache` (it was `UmberCache`), so the read no longer type-checks.
  The binding is followed from its import of `@gild-ui/react/engine` or `@gild-ui/vue/engine`: a named
  import, renamed or not, and a namespace import (`engine.styleCache.sheet`), in a JavaScript or
  TypeScript file; a type-only import, a copy of `styleCache` in a variable of the app's own, a member
  given by a value (`styleCache[name]`) and a `.vue` file are not read. The message says to read what
  the engine's `Cache` has (`prefix` for `key`, `registered` as a map, `getRules(name)`), or to make the
  cache with `createCache` of the engine entry, give it to `configure({ cache })` and read that one,
  which is an `UmberCache`.
- **`PARSE`**: a source file that names `styleCache` and an engine entry, and does not parse.

## Fixtures

`family` is a Next.js app on 0.4.0 with markdown, the registry, the hooks, the MCP server and the
command line, in each range style: the core and the command line pinned exactly, the markdown package
at a `~` range, and the rest at `^` ranges. `style-cache` is an app of React and Vue on 0.4 whose server
renders read `styleCache.key`, `styleCache.inserted` and `styleCache.registered[name]` (reported),
`styleCache.registered.has(name)` (left), and `engine.styleCache.sheet` through a namespace import of
`@gild-ui/vue/engine` (reported); `styleCache.test.ts` holds every other shape. `from-0.3` is a Next.js
app on 0.3 whose root layout imports the registry from `@gild-ui/react/next`: one run takes the step to
0.4.0, which rewrites the import and adds `@gild-ui/next` at `^0.4.0`, and this one, which moves it to
`^0.5.0` with the rest. `step.test.ts` runs migrate's plan over each `before`, compares the files and
the reports with `after` and `reports.json`, and moves a copy through the runner twice: the second run
changes nothing. The fixtures of `gild-ui-0.4.0` stop at 0.4.0. After a change of the step,
`UPDATE_FIXTURES=1 pnpm vitest run` writes `after` and `reports.json`: read the diff.
