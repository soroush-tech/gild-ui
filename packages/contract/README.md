# @gild-ui/contract

Private. The final public shape of the Gild UI React family, written as data and type tests **before** the packages are restructured behind it (epic #157). Nothing here is published.

## What it holds

- `exports/<package>.json` - every entry point of `@gild-ui/core`, `hooks`, `react` and `react-markdown`, and the exact names each exports, values and types apart. A name that is both (a class, or a const with an interface of the same name) is in both lists. `react.json` is written by hand from the decided shape and today's component entries; the other three are today's built surface, edited (`defineThemes` in core's `/theme`).
- `type-tests/<program>/` - one `tsc` program per case, each with its own `tsconfig.json` (extending `type-tests/tsconfig.base.json`: `strict`, `skipLibCheck: false`, the package names of core, hooks, React, React markdown, React Native, React Native markdown, Vue and Vue markdown mapped to their built `dist` declarations). One program per case, because a `declare module` in one program leaks into every file of it. `type-tests/shared/themes.ts` is the app's theme file, imported by the programs that need a registered theme.
- `expected-failures.json` - the checks that fail today, each with the task that makes it pass.
- `src/` - the checker (`exportsOf` reads declarations with the compiler API; `lists`, `programs`, `expected`, `build`, `check`), with its own tests at 100% coverage.
- `src/layers.ts` - the guards of the shared layer ([#198](https://github.com/soroush-tech/gild-ui/issues/198)), run with the checks as `guards/<name>`:
  - `shared-is-neutral`: `packages/shared/src` imports no `react`, `react-dom`, `react-native`, `vue`, no binding of the engine (`@umber-style/react`, `@umber-style/vue`, `@umber-style/react-native`) and no file outside the package;
  - `vue-without-react`: the code of `packages/vue` and `packages/vue-markdown` (`WITHOUT_REACT`) - sources, tests, configuration and `dist` - imports no `react`, `react-dom`, `@types/react`, `@gild-ui/react*` or `@umber-style/react`, and no file of a React package, and their `package.json` lists none of them;
  - `react-sources`: no package imports `packages/react/src` but `@gild-ui/react` itself (the React code the React packages share is `@gild-ui/react-core`'s, by name), react-core names no `@gild-ui/react`, the hybrid takes of react-core at run time only the hooks of `HYBRID_REACT_IMPORTS` (and `<Name>.types`, type-only), and no package imports the files of `packages/react-markdown` (the markdown of Vue and React Native takes the parsing from `@gild-ui/shared`);
  - `internals-dependency`: a built package whose code imports a package of `INTERNALS` (`@gild-ui/shared`, `@gild-ui/react-core`) lists it in `dependencies`, its declarations do not name it (its types are compiled in, typed by the package's own `#theme-components`), and no built file names `#theme-components`.
  - `one-theme-syntax`: no built declaration but the core's declares `interface ThemeSyntax`, and each declaration of a markdown package (`MARKDOWN_PACKAGES`) that adds to the theme imports `@gild-ui/core/syntax`, in the CommonJS build as in the ESM one ([#197](https://github.com/soroush-tech/gild-ui/issues/197)).
  - `phone-builds`: the built code of `@gild-ui/react-native` and `@gild-ui/react-native-markdown` (`PHONE_PACKAGES`) imports each package of the family by an entry it publishes with no `react-native` condition, because a bundle of the web (Expo's, over react-native-web) sets none and would take the web's build: react-core's build for phones is `@gild-ui/react-core/native/<entry>`.
- `src/parity.test.ts` - the markup of each component of `@gild-ui/vue` is the markup of `@gild-ui/react` for the same props (both rendered on a server, compared as trees).
- `src/markdownParity.test.ts` - the markup of `Preview` of `@gild-ui/vue-markdown` is the markup of `@gild-ui/react-markdown` for the same document.

| Program                     | Holds                                                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `paths`                     | every root name and every subpath of `@gild-ui/react` resolves                                                                                                |
| `define-themes`             | `color="brand"` and `variant="pill"` accepted, misspellings rejected, `chart.grid` typed                                                                      |
| `define-themes-mismatch`    | a theme missing a key another has fails at `defineThemes`                                                                                                     |
| `define-themes-message`     | the same, with no suppression: the output says `missing palette.brand`                                                                                        |
| `create-theme-base`         | a theme on `baseTheme` that sets every color group compiles; a brand on `darkTheme` and a change on `lightTheme` take any part                                |
| `create-theme-base-message` | a theme on `baseTheme` that leaves out `text` fails, and the output names it                                                                                  |
| `satisfies-errors`          | a misspelt owner-state field, slot or default prop fails `satisfies ThemeComponents`                                                                          |
| `overrides`                 | `style` takes entries of `StyleSheet.create` only, `slotProps` is keyed by the slots of the component, and a component whose only slot is its root takes none |
| `provider`                  | `ThemeProvider` takes a registered theme and rejects an unknown key                                                                                           |
| `with-theme`                | `withTheme` hands a class component the registered theme type                                                                                                 |
| `markdown-present`          | with a markdown entry imported, its slots and `theme.syntax` are typed                                                                                        |
| `markdown-absent`           | without one, `theme.syntax` is an error                                                                                                                       |
| `markdown-together`         | the three markdown packages in one program, from `dist`: `ThemeSyntax` and `theme.syntax` are the core's one declaration                                      |
| `no-register`               | without the registration, the colors are the built-in ones, and `ThemeProvider` rejects a theme that adds a key                                               |
| `no-register-message`       | the same, with no suppression: the output tells the app to register its themes                                                                                |
| `theme-annotated`           | a theme annotated with `Theme` in the theme file fails: the annotation reads the theme it annotates                                                           |
| `same-api`                  | the props of each component of `@gild-ui/vue` equal those of `@gild-ui/react`, but for the exceptions the file lists                                          |
| `same-api-markdown`         | the props of `Preview` and `CodeBlock` of `@gild-ui/vue-markdown` equal those of `@gild-ui/react-markdown`, but for the exceptions the file lists             |
| `define-themes-vue`         | the app's one theme file, registered once, types `@gild-ui/vue` too: `color="brand"`, its own looks checked by its `ThemeComponents`                          |

A program with an `expect-errors.txt` must fail, and its `tsc` output must hold each line of the file: it checks a message that `@ts-expect-error` cannot read.

## The expected-failure list

`pnpm --filter @gild-ui/contract test` (and `pnpm check`, which prints the report) runs every export-list check and every program, then compares the set of **failing** checks with `expected-failures.json`. It fails when

1. a check fails that is **not** listed: a regression, or a new check nobody listed; or
2. a check is listed and **passes**: the task landed, and the entry must go; or
3. an entry names a check that does not exist.

So the list shrinks as the restructure lands and is empty when the family has its final shape. Checks are named `exports/<package>` and `types/<program>`; an entry is `{ "task": "#162", "reason": "..." }`.

**The rule: the task that makes a check pass removes its entry, in the same commit.** Adding an entry is for a new check that cannot pass yet, and says which task will fix it.

The checks read the packages' **built** declarations. The test builds a package first when its `dist` is missing or older than its `src`, so a fresh checkout runs it as is.

## Adding to the contract

A new entry point or name: edit `exports/<package>.json` (sorted, as the tests demand) and, for `@gild-ui/react`, add its import to `type-tests/paths/index.ts`. A new case: a folder under `type-tests/` with a `tsconfig.json` that extends the base, and its line in `expected-failures.json` if it cannot pass yet.
