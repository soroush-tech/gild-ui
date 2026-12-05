# The step `gild-ui-0.1.0`

Moves an app from `@soroush.tech/design-system` 2.x (and its companions `@soroush.tech/markdown` and
`@soroush.tech/hooks`) to Gild UI 0.1.0: `@gild-ui/react`, `@gild-ui/core`, `@gild-ui/hooks` and
`@gild-ui/react-markdown`. Task [#176](https://github.com/soroush-tech/design-system/issues/176), from the
inventory of [#171](https://github.com/soroush-tech/design-system/issues/171).

## Files

| File                              | What it holds                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `index.ts`                        | The `MigrationStep`: reads each file of the app once, answers with the changes        |
| `data.ts`                         | Reads `inventory/`: where each old name goes, the report messages, the old engine     |
| `inventory/`                      | The step's data: every difference between 2.2.0 and 0.1.0, human and machine readable |
| `source.ts`, `names.ts`           | The parser, the walk over the tree, range edits, the names a file uses                |
| `imports.ts`                      | Rewrites imports, exports, `import()`, `require()`, mocks, `declare module`           |
| `styles.ts`                       | `css` and `style` on components, and `useStyle` with a factory                        |
| `theme.ts`                        | `components` into `defineThemes`, `Theme['components']`, theme augmentations          |
| `detect.ts`                       | What is only reported: calls whose meaning changed, token math, old output            |
| `slots.ts`                        | `slotProps` of a component: a Popover's `paper` renamed, what a slot does not take    |
| `dependencies.ts`                 | package.json: packages added and removed, React, and its reports                      |
| `fixtures/<name>/before`, `after` | An app on 2.2.0 and what the step must make of it; `reports.json` is what is left     |

`inventory.json` is the source of every report message (`[ID]` and then the item's `how`), so a
message cannot drift from the inventory; `imports.json` is the import map. `data.test.ts` checks that
every module the map names is an entry of the workspace's package.

## The parser

`@babel/parser`, a development dependency of the package that `tsdown` bundles into `dist`, so the
command line still has no dependency to install. A file is read as TypeScript with JSX (TypeScript
without it for `.ts`, `.mts`, `.cts`); the tree has the range of every node, and every edit replaces a
range of the original text, so nothing the step does not touch changes by a byte. A file that does not
parse is reported and left as it is. The small tokenizer a regular expression would give cannot tell
an `import` in a string or a comment from one in code, nor read a JSX attribute: those are the two
things this step has to do.

## What it edits

- **Imports**, one entry for each name of the styling system
  (`import { ThemeProvider } from '@gild-ui/react/ThemeProvider'`), the theme from
  `@gild-ui/core/theme`, the style-prop functions from `@soroush.tech/styled-system`, every component
  from `@gild-ui/react/<Component>`, hooks, markdown. Aliases, `type` modifiers and the quotes and
  semicolons of the file are kept; statements that meet in a module are merged, and one that goes to
  several is split. The same for `export ... from`, `import()`, `require()`, `vi.mock`/`jest.mock`,
  `import('x').T`, `declare module 'x'`, and the old paths named in comments.
- **`css` and `style` on a Gild UI component** (one imported from a component entry, or made with
  `styled`): a static object is lifted into `const styles = StyleSheet.create({ ... })`, an entry for
  each place; `css={(theme) => ({ ... })}` that reads nothing but its theme becomes a function sheet
  and `const x = useStyle(sheet)` at the top of the function component, when the component has a body
  with lines of its own.
- **`useStyle({ getStyles: (theme) => ({ ... }) })`** becomes a function sheet and
  `useStyle(sheet).root`; a `css={result}` of it becomes `style={result}`.
- **`components` in `createTheme`**, when every `createTheme` call of a file has the same
  `components` and the file collects its themes in one place (an object of the calls, or consts
  gathered by `const themes = { light, dark }`): moved into `defineThemes(themes, components)`; the
  exported names stay (`export const { light, dark } = themes`), and the themes object is exported by
  its name. Themes with no `components` get an empty one. A `: Theme` on those themes (or a type on the
  object that holds them) is removed: the registered type is the result of `defineThemes`, and an
  annotation makes a type cycle.
- **`: Theme` on a theme** (THM-003): `: Theme`, `: Record<K, Theme>` and `satisfies` either come off
  every value built as a theme - `createTheme(...)`, `defineThemes(...)`, an object literal - in any
  file, with `Theme` imported from an old theme path or from `@gild-ui/core/theme`, under any alias.
  `Theme` is the app's registered theme now: an annotated theme reads its own type once the app
  registers its themes. A parameter typed `Theme`, and a `Theme` of another module, stay; an import
  of `Theme` that nothing uses then goes.
- **The setup module and its calls** (`setup.ts`, with `plan/setupWiring.ts`, the code `init` uses):
  `setup.ts` is written next to the module that collects the themes, importing them by the exported
  name and configuring the engine with the theme the app starts in (`configure({ serverTheme:
  themes.<start> })`, from `@gild-ui/react/engine`: what server components, and a component with no
  provider above it, read). An app of one theme (a top-level `const` that is the only `createTheme`
  call) gets it too, and its file exports the theme. The start theme is read by `start.ts`: the first
  value of the `useState` a `ThemeProvider`'s `theme` follows (a conditional on a boolean or a string
  state, or `themes[mode]`); when it cannot be read the first theme is configured and `SET-003` asks the
  person to confirm it. The framework is detected as `init` detects it (`findFramework`), and `setup()` is called
  where it runs first: Vike's `+onCreateGlobalContext` (created next to the shallowest `+config`,
  `+onRenderHtml` or `+onRenderClient`, or the call goes first in the function the app has); the top of
  the one file that starts a Vite or React Router app, and of `entry-server`; Next.js's
  `instrumentation.ts` (first in `register()`, or a new file), `instrumentation-client.ts` and the root
  layout; an Astro integration in `astro.config`. The wiring is planned over the files as the rest of
  the step leaves them, so a root whose imports were rewritten gets the call in the same edit. A file
  is never overwritten: a `setup.ts` that exists, no module that collects the themes (`SET-001`), and an
  entry that is not the standard shape or is missing (`SET-002`) are reported with the exact lines.
  The tests and the stories start the code on their own: `setup()` is also called first in the setup
  files of the Vitest or Jest config (`setupFiles`, `setupFilesAfterEnv`), the files named
  `setupTests`, `vitest.setup` or `jest.setup`, and `.storybook/preview` (`plan/setupWiring.ts`,
  `wireTestEntries`); one written with `require` is reported with the line to add (`SET-004`).
- **`slotProps`** (`slots.ts`): a Popover's `paper` slot is `root` (CMP-009). Every other slot of 2.2.0
  keeps its name and stays as it is - `slotProps.list` of a Menu and a ContextMenu, the Tooltip's
  `root` and `arrow`, a Breadcrumbs' `collapsedIcon` - but the `onKeyDown` of a `list` moves to the
  component's own `onKeyDown` prop (CMP-010).
- **`Theme['components']`** is `ThemeComponents`; the `declare module` of the old theme is the
  core one.
- **package.json**: `@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-markdown` and
  `@soroush.tech/styled-system` `^6.0.3` where an import reaches them; the old markdown and hooks
  packages and every `@emotion/*` package no file names any more after the step (the engine, its server, its Babel
  plugin, its Jest serializer) removed; `react` and
  `react-dom` to `^19.2.8` where lower; `jsdom` to `^31.0.1` where lower, as a style in a cascade
  layer is read from jsdom 31 on (DEP-010). The runner puts `@gild-ui/react` where the design system was.

## What it reports

Every report is a file and a line - the line of the file as the step leaves it, which is what a person opens - and the inventory's words. Imports it cannot decide (a default or
namespace import of a path whose names are split, a path or a name the inventory does not know, a
path built at run time, a file of an old package read by another path: an alias of `node_modules`), what has no successor (`TabsVariants`, `ComponentStyle`, ...), the `css` and
`style` it cannot lift (props, state, a conditional, a theme function that reads more than its
theme), `components` it cannot move, a theme module (the
registration recipe), server rendering (`useServerInsertedHTML`, the server's critical-style
extraction, `createCache`), `withTheme`, `css` and `keyframes` calls, token math in style functions,
the Tooltip arrow's style, a key of a slot that is not `style`, `className`, `data-*` or `aria-*` (a
`slotProps.list.onKeyDown`: behaviour stays out of slots), a `data-*` on a control drawn in a box (`Checkbox`, `TextInput`, `Menu`, ...: it is on the control now), providers and portals, selectors of the old output, the old engine's
settings in tsconfig and Babel, `design-system init` in a script, peer ranges, React 18 pins, and two
lists of what no source line shows: output and type differences, to check once the app runs.

## Fixtures and tests

`fixtures/docs-app` is the documentation app at the 2.2.0 tag, trimmed to the files the step
touches; `fixtures/init-templates` is what `init` wrote at 2.2.0; `fixtures/next-instrumentation` is a
Next.js app that has an `instrumentation.ts` already (the call goes into its `register()`),
`fixtures/astro` an Astro app (the integration), `docs-app` is a Vike app and `init-templates` a
Vite one; `fixtures/synthetic` has every
shape the others do not (the `css` prop, the pragma, `TabsVariants`, owner states, `/testing`,
`/catalog`, `withTheme`, keyframes, the Tooltip arrow, a file that does not parse, ...).
`fixtures.test.ts` runs the step through the runner over each `before` and compares every file and
the report list with `after` and `reports.json`, runs it again over the result (nothing left to
edit), and moves a copy through `runMigrate` twice (the second run does nothing). After a change of
the step, `UPDATE_FIXTURES=1 pnpm vitest run` writes the `after` and `reports.json`: read the diff.
`pnpm test:types` type-checks the `after` of `init-templates`, the files of `docs-app` that
need nothing the fixture does not carry, and the themes of `synthetic` the step took the annotations
off, registered (`typecheck.d.ts`), against the workspace's built packages.
