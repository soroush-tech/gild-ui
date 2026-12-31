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
| `styleCache.ts`                   | `styleCache` rewritten to `getStyleCache()`, and what it cannot rewrite, reported |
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
- **`styleCache` -> `getStyleCache()`**: `styleCache` of `@gild-ui/react/engine` and `@gild-ui/vue/engine`
  is deprecated in 0.5 and removed in 0.6; `getStyleCache()` returns the cache the engine writes to when
  it is called. A named import of `styleCache` from an engine entry, renamed (`styleCache as cache`) or
  named by a string, becomes `getStyleCache`, and each use of the binding `getStyleCache()`
  (`<CacheProvider value={getStyleCache()}>`, `extractPageStyles(getStyleCache(), html)`, a shorthand
  `{ styleCache }` becomes `{ styleCache: getStyleCache() }`), in a JavaScript or TypeScript file. A
  file that imports `getStyleCache` of that entry already loses the import of `styleCache` instead (the
  whole line when it was the only name). A member, a key and a name inside a type (a parameter of a
  function type, a property of a type literal) are not uses. A type-only import is left. A use copied
  when a module loads (`const cache = styleCache`) becomes `getStyleCache()` at the same place, which
  reads the same cache as the copy did.

## What it leaves

`styleCache` still works in 0.5, deprecated: a live binding that is the cache the engine makes when
`compiled()` of the compiler is among the plugins of `configure`, set by `configure`. An app of 0.4 has
no `compiled()`, so its `styleCache` is the library's own cache, as before. A module that copies the
cache when it loads keeps the first once the app adds `compiled()`, which is new in 0.5; the step
reports no copy. A `.vue` file and a dynamic `import()` of an engine entry are not read.

The new packages and entries of 0.5 (`@gild-ui/vite-react`, `@gild-ui/vite-vue`, each with
`/runtime`, and `@gild-ui/core/syntax`) are for an app to take up, not a change to its code,
and `ThemeSyntax` is still exported by each markdown package: the step adds and rewrites nothing for
them. What 0.5 changes with no change to an app's code (the UmberStyle version) is not migrated and not
reported.

## What it reports

- **`CACHE-002`**: a `styleCache` the step does not rewrite, as no rewrite is right in every app: a
  read through a namespace import (`engine.styleCache`, at each read; the message says to write
  `engine.getStyleCache()`), a re-export (`export { styleCache } from '@gild-ui/react/engine'`, at the
  export: the app's own modules that import it change too), and a named import (at the import) whose
  file imports `styleCache` more than once (one of each entry, two caches), declares or writes the
  name again (a parameter, a variable, a function, a class), has a `getStyleCache` of its own or of the
  other entry, exports the binding (`export { styleCache }`), or reads it in a type
  (`typeof styleCache`). The message says to import `getStyleCache` and write `getStyleCache()` at
  each use.
- **`CACHE-001`**: a read of a member of `UmberCache` that the engine's `Cache` does not have, on
  `styleCache`, rewritten or not: `key`, `compat`, `inserted`, `sheet` and `insert`, and `registered` read by class name
  (`styleCache.registered[name]`; the engine's `registered` is a map, read with `get` and `has`). 0.5
  types `styleCache` as the engine's `Cache` (it was `UmberCache`), so the read no longer type-checks.
  The binding is followed from its import of `@gild-ui/react/engine` or `@gild-ui/vue/engine`: a named
  import, renamed or not, and a namespace import (`engine.styleCache.sheet`), in a JavaScript or
  TypeScript file; a type-only import, a copy of `styleCache` in a variable of the app's own, a member
  given by a value (`styleCache[name]`) and a `.vue` file are not read. The line is that of the file as
  the step leaves it. The message says to read what the engine's `Cache` has (`prefix` for `key`,
  `registered` as a map, `getRules(name)`), or to make the cache with `createCache` of the engine entry,
  give it to `configure({ cache })` and read that one, which is an `UmberCache`.
- **`PARSE`**: a source file that names `styleCache` and an engine entry, and does not parse: its
  `styleCache` is neither rewritten nor read.

## Fixtures

`family` is a Next.js app on 0.4.0 with markdown, the registry, the hooks, the MCP server and the
command line, in each range style: the core and the command line pinned exactly, the markdown package
at a `~` range, and the rest at `^` ranges. `style-cache` is an app of React and Vue on 0.4 whose server
renders read `styleCache.key`, `styleCache.inserted` and `styleCache.registered[name]` (rewritten to
`getStyleCache()` and reported), `styleCache.registered.has(name)` (rewritten), and
`engine.styleCache.sheet` through a namespace import of `@gild-ui/vue/engine` (reported twice: the
namespace, and the member). `get-style-cache` is a Vike app of React and Vue on 0.4 with the shell
and the head of an app of the command line (a named import, and a renamed one used in a shorthand
property), a re-export, a file that reads both entries' caches (one through a namespace, and a name in
a function type that is left), and a file that declares the name again (reported, left);
`styleCache.test.ts` holds every other shape. `from-0.3` is a Next.js
app on 0.3 whose root layout imports the registry from `@gild-ui/react/next`: one run takes the step to
0.4.0, which rewrites the import and adds `@gild-ui/next` at `^0.4.0`, and this one, which moves it to
`^0.5.0` with the rest. `step.test.ts` runs migrate's plan over each `before`, compares the files and
the reports with `after` and `reports.json`, and moves a copy through the runner twice: the second run
changes nothing. The fixtures of `gild-ui-0.4.0` stop at 0.4.0. After a change of the step,
`UPDATE_FIXTURES=1 pnpm vitest run` writes `after` and `reports.json`: read the diff.
