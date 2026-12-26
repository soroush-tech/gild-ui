---
name: imports
description: How a file in packages/ names another file of the repo - `./x` and `../x` stay relative, anything that climbs more than one folder goes through an alias (`#src/...` for the package's own sources, `#root/...` for its other files, both in the `imports` of its package.json; another package by its name; `#contract/...` and the single-file maps in tsconfig.json `paths`, copied into `imports` by `pnpm gen:import-aliases`), what stays relative (a package.json), how the React packages reach the code they share (`@gild-ui/react-core`, by name), and how tsc, Vite, Vitest, Storybook, tsdown and the lint rule read them. Use when writing or reviewing an import, adding a package, or touching a package.json `imports`, a tsconfig.json `paths`, vitest.config.ts, .storybook/main.ts, tsdown.config.ts or the oxlint configs.
paths: 'packages/**'
metadata:
  internal: true
---

# Imports in packages/

## The rule

An import that climbs **more than one folder** goes through an alias. `./x` and `../x` stay relative.

```ts
import { Collapse } from '../Collapse' // one folder up: relative
import { styled } from '#src/style/styled' // was '../../style/styled'
import { renderThemed } from '#root/test/render' // was '../../test/render': outside src/
import { entryCases } from '#contract/entryTests' // was '../../contract/src/entryTests'
import type { Theme } from '@gild-ui/core/theme' // another package: by its name
```

The same holds for `export ... from`, `import()`, `vi.mock()` and `import type`. The lint rule
(below) catches every form but `vi.mock()`.

One thing stays relative at any depth: **a package.json** (`import { version } from
'../../package.json'`, `'../../react/package.json'`). It needs no alias.

## The aliases

| Alias                     | Names                                                                      | Kept in                                                                            |
| ------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `#src/...`                | the package's own `src/`                                                   | `package.json` `imports`: `"#src/*"` (the form below)                              |
| `#root/...`               | the package's own files outside `src/` (`test/`, `vitest.react-native.ts`) | `package.json` `imports`: `"#root/*"` (the form below)                             |
| `@gild-ui/<package>/...`  | another package of the family, by its public entries                       | its `exports` (in the workspace they point at `./src`)                             |
| `@gild-ui/shared/...`     | the framework-neutral sources, a dependency of each package that uses them | `tsconfig.json` `paths`: `"@gild-ui/shared/*": ["../shared/src/*"]`                |
| `@gild-ui/react-core/...` | the React code the React packages share, a dependency of each              | `tsconfig.json` `paths`: `"@gild-ui/react-core/*": ["../react-core/src/*"]`        |
| `#contract/...`           | the private contract's shared entry tests                                  | `tsconfig.json` `paths`: `"#contract/*": ["../contract/src/*"]`, copied to imports |
| `#react-native-stand-in`  | react-native's stand-in of `react-native`, in react-hybrid's tests         | react-hybrid's `tsconfig.json` `paths` (one file), copied to `imports`             |

The single-file maps keep their names and places: `#overrides`, `#theme-components` and react-core's
`#bridge` (`paths`, and `imports` where the package has them). The docs app has `#repo/...` for the repository's root
(`#repo/scripts/check-skills.mjs`), by hand in its `imports`.

Which package may import which sources of another is not this skill's: the layer guards of
`packages/contract/src/layers.ts` (`HYBRID_REACT_IMPORTS`, `REACT_NATIVE_IMPORTS`, `REACT_SHARED`) hold
it, resolving an alias with its `aliasTarget` (`paths` of the nearest tsconfig.json first, then the
`imports` of the nearest package.json) and a relative path as itself.

## `#src` and `#root` live in package.json

tsc reads **one** `paths` per program, and the sources of a package are compiled by other programs too
(`@gild-ui/react-core`'s by react, react-hybrid, react-native and react-native-markdown; `@gild-ui/react`'s
by react-markdown, lab, story-demo and the Next fixture; story-demo's by `apps/docs`). A `src/*` in
`paths` would resolve against whichever
program compiles the file. Node's subpath `imports` are read from the `package.json` nearest to the
importing file, by tsc, Vite, rolldown, tsdown and Next alike. The form:

```json
"imports": {
  "#src/*": {
    "types": ["./src/*.ts", "./src/*.tsx", "./src/*/index.ts", "./src/*/index.tsx"],
    "default": "./src/*"
  },
  "#root/*": {
    "types": ["./*.ts", "./*.tsx", "./*/index.ts", "./*/index.tsx", "./*"],
    "default": "./*"
  }
}
```

- `types` is tsc's: it adds no extension to an `imports` target, so it tries the list in order (a
  `moduleSuffixes` program still finds `.native.tsx`). `#root`'s last `./*` takes a name with its
  extension (`#root/scripts/gen-theme-components.mjs`).
- `default` is everyone else's: Vite takes only the **first** target of a list, then adds the extension
  and `index` itself (and `.native.tsx` before `.tsx` in a native mode). A list alone fails in Vite for
  any `.tsx` or folder; `./src/*` alone fails in tsc.
- Add only the entries a package uses (`@gild-ui/react-native-markdown` has `#root/*` alone).
- Publishing: tsdown bundles every `#...` away, so the published `imports`, whose targets are not in the
  tarball, is never read. `publishConfig` does not touch it.

## `paths` aliases, copied into `imports` by the generator

A cross-package alias (`#contract/*`) and the single-file maps are `tsconfig.json` `paths`: tsc reads
`paths` **before** `imports`. Vite answers every `#...` from the `imports` of the nearest package.json
**first**, and when the package has an `imports` field without the name it fails (`Missing
"#contract/entryTests" specifier in "@gild-ui/vue" package`) instead of falling through to `paths`.

So `pnpm gen:import-aliases` (`scripts/gen-import-aliases.mjs`, logic and tests in
`packages/contract/src/importAliases.ts`) copies each `#...` entry of a package's `tsconfig.json` `paths`
into its `package.json` `imports`, for the packages that have `imports`: a pattern in the form above
(`"#contract/*"` -> `{ "types": [...], "default": "./../contract/src/*" }`; Vite and rolldown accept a
target outside the package), an exact name as its file. It leaves the package's own entries and never
deletes one: an alias taken out of `paths` is taken out of `imports` by hand. The pre-commit hook and CI's
lint job run `pnpm gen:import-aliases --check`. Edit `paths`, run the generator, commit both.

## Where each tool reads them

| Tool             | `imports` (`#src`, `#root`, the copies) | `paths` (`@gild-ui/shared`, `#contract`, the maps)                                                 |
| ---------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| tsc              | natively (`types`), after `paths`       | natively, first                                                                                    |
| Vitest, Vite dev | natively, first                         | `resolve: { tsconfigPaths: true }` in `vitest.config.ts` (in each inline project), after `imports` |
| Storybook        | natively                                | `viteFinal` in `.storybook/main.ts`: `resolve: { ...viteConfig.resolve, tsconfigPaths: true }`     |
| Vite build       | natively                                | natively: rolldown reads the tsconfig.json nearest to each file                                    |
| tsdown           | natively                                | natively: the tsconfig it is given (its `tsconfig` option, `tsconfig.json` by default)             |
| Next (Turbopack) | natively                                | -                                                                                                  |

Vite reads the tsconfig.json **nearest to each importing file**, so a package or app whose Vitest or Vite
dev server reads another package's sources needs `tsconfigPaths: true` when those sources use `paths`
aliases, even with no alias of its own (the contract's Vitest reads Vue's sources).

**Every `paths` entry is an alias at run time**, not only for the checker. An entry written for tsc alone
(a package name pointed at a folder of `node_modules`) changes what Vite loads: remove it or make it right
for both.

**Vitest caches transforms by module, not by tsconfig.json** (5.1.2's `fsModuleCache`): after changing
`paths` or `imports`, run `vitest --no-fsModuleCache` once, or `vitest --clearCache`, or a test keeps the
old target.

## The React code the React packages share: `@gild-ui/react-core`

react-hybrid, react-native and react-native-markdown take React's prop types (`<Name>.types`) and the
React code they share with `@gild-ui/react` (`style/styled`, `styleEngine`, `theme/hooks/useDefaultProps`,
the contexts, the logic hooks, `utils/useTransition`, `Typography`, `View`, `Flex`, ...) from
`@gild-ui/react-core`, by name: `import { styled } from '@gild-ui/react-core/style/styled'`. No package
imports `packages/react/src` but `@gild-ui/react` itself (the guard `react-sources`).

Each of them maps the name to the sources in its `tsconfig.json` `paths`
(`"@gild-ui/react-core/*": ["../react-core/src/*"]`), as for `@gild-ui/shared`. A file reached through a
package's `exports` is an external library file for tsc: tsdown's declaration build gets no declaration
for it (`tsgo did not generate a declaration file`), and the declarations must compile the types in (the
next section). Through `paths` it is a source file of the program, checked under the importing
package's `#overrides`, so a `<Name>.types` takes that package's `style`.

## The declarations must still inline React's types

`@gild-ui/react`, `@gild-ui/react-hybrid`, `@gild-ui/react-native` and `@gild-ui/vue` ship React's (or
shared's) prop types compiled into their own declarations (`deps.dts.alwaysBundle` of their
`tsdown.config.ts`), each with its own `#overrides` and `#theme-components`; their code imports
`@gild-ui/shared` and `@gild-ui/react-core` by name, dependencies. After any change to imports, `imports`
or `paths`, build and check that no built file names an alias, a source path or `@gild-ui/react`, and no
declaration names `@gild-ui/shared` or `@gild-ui/react-core`:

```sh
pnpm build && grep -rlE "from ['\"](#|\.\./\.\./|src/|@gild-ui/react['\"/])" dist   # prints nothing
grep -rlE "from ['\"]@gild-ui/(shared|react-core)" dist --include='*.d.?ts'      # prints nothing
```

and compare `dist` with a build from before the change (a declaration moving to a shared chunk is the
same API; run `pnpm test:types`).

## The lint rule

`packages/eslint-config/.oxlintrc.imports.json`, in the base config's `extends` (every layer inherits
it): `no-restricted-imports` with the pattern group `["../../**", "!**/package.json",
"!../../vendor/a2ui/**"]` - a gitignore-style group, since oxlint's regex has no look-ahead for the
package.json exception; the last negation is `@soroush.tech/ui-spec`'s vendored A2UI files, as an override
in the base config cannot name one package (its `files` globs are relative to the linted package).
`**/fixtures/**` is exempt there, and `packages/cli/.oxlintrc.json` exempts the apps of its type
tests (`type-tests/**`; its `lint` script leaves its app templates, `templates/**`, out).

## A new package

1. `package.json` `imports`: the `#src/*` form above (and `#root/*` if a deep file imports a root one).
2. `tsconfig.json` `paths`: `#contract/*` if its tests take the contract's entry tests; then
   `pnpm gen:import-aliases`.
3. `vitest.config.ts`, and `.storybook/main.ts` when it has one: `tsconfigPaths: true` as in the table,
   when it has `paths` aliases or reads sources that do.
4. `tsdown.config.ts`: nothing.
5. Check: `pnpm typecheck`, `pnpm lint`, `pnpm test:coverage`, `pnpm build` (and the declarations check
   above), `pnpm --filter @gild-ui/contract check`, `pnpm gen:import-aliases --check`, and the typecheck
   of every package that compiles its sources:

```sh
cd packages/<consumer> && npx tsc --noEmit --listFilesOnly | grep packages/<package>/src
```
