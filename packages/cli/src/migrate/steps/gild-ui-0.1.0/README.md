# The step `gild-ui-0.1.0`

Moves an app from `@soroush.tech/design-system` 2.x (and its companions `@soroush.tech/markdown` and
`@soroush.tech/hooks`) to Gild UI 0.1.0: `@gild-ui/react`, `@gild-ui/core`, `@gild-ui/hooks` and
`@gild-ui/react-markdown`. Task [#176](https://github.com/soroush-tech/gild-ui/issues/176), from the
inventory of [#171](https://github.com/soroush-tech/gild-ui/issues/171).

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
| `baseTheme.ts`                    | `baseTheme` read as a theme: `darkTheme`, the dark theme it was in 2.x                |
| `register.ts`                     | The registration of the themes, the opt-out of the style props, the pieces retyped    |
| `detect.ts`                       | What is only reported: calls whose meaning changed, token math, old output            |
| `slots.ts`                        | `slotProps` of a component: a Popover's `paper` renamed, what a slot does not take    |
| `server.ts`                       | The server extraction of the previous engine, in its standard shape: `styleServer`    |
| `globals.ts`                      | The global styles of an app, a `css` template of plain rules: the style object        |
| `dependencies.ts`                 | package.json: packages added and removed, React, and its reports                      |
| `fixtures/<name>/before`, `after` | An app on 2.2.0 and what the step must make of it; `reports.json` is what is left     |

`inventory.json` is the source of every report message (`[ID]`, what is at the place found, and the
item's `message`), so a message cannot drift from the inventory; `how` is the inventory's own note of
what changed and what the step does, and no person reads it. Every item the step reports has a
`message`, and only those: `data.test.ts` checks both, and `fixtures.test.ts` that no message holds a
note of the inventory ("the step", "file:line", ...), the previous engine's name, or a sentence left
open. `imports.json` is the import map; `data.test.ts` checks that every module the map names is an
entry of the workspace's package.

Every link the step prints or writes - an item's `guide`, the follow-up line, the comment over the
opt-out of the style props - is built by `docsLink` of `data.ts`: the markdown file of the docs on
GitHub (`https://github.com/soroush-tech/gild-ui/blob/main/<file>#<anchor>`). The docs site is deployed
with a stable release only (2026-12-05), so a link to it is dead while Gild UI is a prerelease, and a
link that changed with the version would change the fixtures when a release is cut; the file on GitHub
is there for every version. `data.test.ts` checks that each file exists and has the heading of its
anchor, and that nothing in the step names the site.

## The files it reads

The runner lists the app's own files (`listAppFiles`, `detect/ignore.ts`): none in a folder of build
output or dependencies (`node_modules`, `dist`, `build`, `out`, `coverage`, `public`,
`storybook-static`, `.next`, `.nuxt`, `.output`, `.vercel`, `.turbo`, `.cache`, at any depth), and none
that a `.gitignore` ignores - the app's, the ones in its folders, and those of the folders above it up
to the root of its repository. A built bundle names the old packages too, and nobody edits it by hand.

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
- **`baseTheme`** (THM-013, `baseTheme.ts`): in 2.x a complete dark theme, in 0.1.0 the structure of
  every theme with no color; `darkTheme` is what it was. Every place the file reads it - a provider's
  `theme`, `serverTheme`, `baseTheme.palette...`, a spread, `createTheme(baseTheme, { name: 'x' })` -
  reads `darkTheme`, so the app looks the same, and so does the import. `createTheme(baseTheme, {
  ... })` whose overrides set every color group in full (`colorScheme`, `palette` with its seven
  colors and their shades, `background`, `text`, `border`, `skeleton`, `switch`, `shadow`, `shadows`,
  `logoFilter`, `portraitBlend`) keeps `baseTheme`. A reference inside a range another edit moves is
  left as it is, and the import brings `darkTheme` in under the old name.
- **The registration** (THM-006): in the TypeScript file that exports the `defineThemes` result -
  the one the step wrote, or one the app had - `declare module '@gild-ui/core/theme' { interface
  Register { themes: typeof <name> } }`, as `init` writes it (`createRegistration` of
  `templates/templates.ts`), in the file's quotes and line breaks. Not when a file of the app declares
  `Register` already, and not in JavaScript. An app of one theme - the only `createTheme` call of the
  app, the whole value of a top-level `const` - is collected too:
  `export const themes = defineThemes({ editor: createTheme(...) }, {})`, the key named after the const
  (`editorTheme` -> `editor`), and the const kept as `export const editorTheme = themes.editor`, so what
  imports it keeps working (a type of the app's own on it stays; `: Theme` goes). When no file collects
  the themes in one place, the first `createTheme` call of each file is reported with the recipe. Beside it the step writes the opt-out
  of the style props, `declare module '@soroush.tech/styled-system' { interface Register { values:
  'wide' } }`, under a comment that removing it makes them take only the themes' tokens: 2.x took raw
  values (`p="13px"`), and registered themes make the style props strict. Not when the app declares
  that `Register` already; an app that lists no `@soroush.tech/styled-system` gets it at exactly the
  version `@gild-ui/react` pins, so the declaration resolves to the copy Gild UI reads.
- **The pieces of the themes** (THM-012, `register.ts`): `Theme` is the registered themes then, so in
  the file of the registration and the files it imports by a relative path, `Theme['<key>']` that
  types a value (`const layout: Theme['layout']`, `satisfies Partial<Theme['palette']>`) becomes the
  type of that scale (`ThemeLayout`, `ThemePalette`, `string` for a plain key), imported from
  `@gild-ui/core/theme` in place of `Theme` once nothing else uses it. Otherwise the annotation reads
  the themes it is part of, and TypeScript reads the whole theme as `any`. A parameter, and any other
  file, keeps `Theme['<key>']`; a key the theme's shape does not have is reported.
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
  provider above it, read). An app of one theme that the step cannot collect (its `components` is not
  a name, or it is a `let`) gets it too, and its file exports the theme. The start theme is read by `start.ts`: the first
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
- **The server extraction** (STY-008, `server.ts`): the default import of the previous engine's
  `create-instance`, called once with the 2.x `styleCache` as the value of a `const` of its own, and
  that `const` destructured into the server's functions (`const { extractCriticalToChunks,
  constructStyleTagsFromChunks } = createServer(styleCache)`) or read by member
  (`server.extractCriticalToChunks(html)`): the declaration and the factory's import go, each call
  reads `styleServer.<name>`, imported from `@gild-ui/react/server`, and the `styleCache` import goes
  when nothing else reads it. `styleServer` reads the cache of the configured engine, which is
  `styleCache` unless `setup()` gives another. The server package goes from package.json once no file
  names it; a test that mocks or imports it keeps it, and its own STY-008 item says to remove the
  package once that file is changed. Any other shape is reported.
- **The global styles** (STY-002, `globals.ts`): a top-level `const` arrow of one parameter whose body
  is a `css` template of plain rules - a selector, then declarations whose values are text and reads of
  the parameter (`${theme.fonts.body}`) - and that is given only to the `styles` of `Global`, alone or
  in its list (`<Global styles={[globalLocalStyles, globalStyles]} />`), returns the style object the
  template describes: `(theme: StyleTheme) => ({ html: { fontFamily: theme.fonts.body }, '#root': {
  minHeight: '100dvh' } })`. `StyleTheme`, a type of `@gild-ui/react`, is the theme `Global` gives a
  function (each token a CSS variable), so the function type-checks where `Theme` did not; the
  `css` and `Theme` imports go when nothing else reads them. A template with anything else - an
  at-rule, a nested rule, a comment, `!important`, an escape, a call such as
  `${theme.breakpoints.up('lg')}` - is reported.
- **`Theme['components']`** is `ThemeComponents`; the `declare module` of the old theme is the
  core one.
- **package.json**: `@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-markdown` and
  `@soroush.tech/styled-system` where an import reaches them, as the app's `.npmrc` says (the markdown
  and hooks packages in the range style of the old ones they replace; `@soroush.tech/styled-system`
  exactly at the version `@gild-ui/react` pins, `6.1.1`, read from `packages/react/package.json` when
  the command line is built), and an app's own `@soroush.tech/styled-system` at that version or below
  (`6.0.0`, `^6.1.0`) set to exactly that version, so the app and Gild UI share one copy and its
  registration (a caret or a tilde would install a newer patch beside Gild UI's pinned one; a range
  above it, `^6.2.0`, stays); the old markdown and hooks
  packages and every `@emotion/*` package no file names any more after the step (the engine, its server, its Babel
  plugin, its Jest serializer) removed; `react` and
  `react-dom` to `19.2.8` where lower; `jsdom` to `31.0.1` where lower, each in the app's range style, as a style in a cascade
  layer is read from jsdom 31 on (DEP-010). The runner puts `@gild-ui/react` where the design system was.
  An old package a file still reads a file of by another path (`npm/@soroush.tech/design-system/package.json`,
  an alias of `node_modules`) stays, as a devDependency at the range the app had, so the import
  resolves; each such import is reported (`IMP-INSIDE`): change it, then remove the package. The
  step keeps the design system by adding it itself, which the runner then does not remove. So an app
  that lists `@gild-ui/react` 0.1.0 or later and the design system has taken the step unless a source
  file still imports a module of an old package that the step moves: the step's `isPending`
  (`pending.ts`) reads that, and the runner starts from 2.x again only then.

## What it reports

Every report is a file and a line - the line of the file as the step leaves it, which is what a person opens - and what is wrong there and what to do, in the item's `message`. Imports it cannot decide (a default or
namespace import of a path whose names are split, a path or a name the inventory does not know, a
path built at run time, a file of an old package read by another path: an alias of `node_modules`), what has no successor (`TabsVariants`, `ComponentStyle`, ...), the `css` and
`style` it cannot lift (props, state, a conditional, a theme function that reads more than its
theme), `components` it cannot move, themes it cannot register (the
recipe), server rendering (`useServerInsertedHTML`, the server's critical-style
extraction in any shape but the standard one, with the package to remove once no file imports it,
`createCache`), `withTheme`, `css` calls, a member read of what `keyframes` made
(`spin.name`: the value is the animation's name now, a string; using it in a style is not reported), token math in a style function (where `theme` is the parameter of a
function given to `styled`, `css`, `keyframes`, `StyleSheet.create`, a `getStyles`, or a `css` or
`styles` prop: a `theme` of `useTheme()` holds values, and is not reported),
the Tooltip arrow's style, a key of a slot that is not `style`, `className`, `data-*` or `aria-*` (a
`slotProps.list.onKeyDown`: behaviour stays out of slots), a `data-*` on a control drawn in a box (`Checkbox`, `TextInput`, `Menu`, ...: it is on the control now), providers and portals, selectors of the old output, the old engine's
settings in tsconfig and Babel (not one in a `//` or `#` comment, which is off; the
`@jsxImportSource` pragma is read from any comment), `design-system init` in a script, peer ranges and
React 18 pins.
What no source line shows - the output and the types that changed - is no item: the step's
`followUp`, one line printed after the checklist, sends the person to the list in the command line
docs.

## Fixtures and tests

`fixtures/docs-app` is the documentation app at the 2.2.0 tag, trimmed to the files the step
touches; `fixtures/init-templates` is what `init` wrote at 2.2.0; `fixtures/next-instrumentation` is a
Next.js app that has an `instrumentation.ts` already (the call goes into its `register()`),
`fixtures/astro` an Astro app (the integration), `docs-app` is a Vike app and `init-templates` a
Vite one; `fixtures/single-theme` is an app of one theme with its global styles and a
`.prettierrc.json`, so the runner formats the files the step changed (the test checks the command,
before the install), and nothing is left to a person; `fixtures/synthetic` has every
shape the others do not (the `css` prop, the pragma, `TabsVariants`, owner states, `/testing`,
`/catalog`, `withTheme`, keyframes, the Tooltip arrow, a file that does not parse, ...);
`fixtures/old-engine` lists the previous engine's packages (its server, its Babel plugin, its cache,
its Jest serializer), removed where no file names them after the step.
`docs-app` and `synthetic` carry a `storybook-static/` bundle that names the old packages: it is in
`after` as it is in `before`, and reported nowhere (the repo's `.gitignore` lets these two folders in).
`fixtures.test.ts` runs the step through the runner over each `before`, its files listed as the runner
lists them (`filterAppFiles`), and compares every file and
the report list with `after` and `reports.json`, runs it again over the result (nothing left to
edit), and moves a copy through `runMigrate` twice (the second run does nothing). After a change of
the step, `UPDATE_FIXTURES=1 pnpm vitest run` writes the `after` and `reports.json`: read the diff.
`pnpm test:types` type-checks the `after` of `init-templates`, the files of `docs-app` that
need nothing the fixture does not carry (its themes with the registration the step wrote), and the
themes of `synthetic` the step took the annotations off, registered (`typecheck.d.ts`), and the
themes the step registered in `synthetic` with the opt-out beside them and the pieces it retyped, a
component with raw style values (`p="13px"`) included (`tsconfig.registered.json`), and the theme,
setup module and global styles of `single-theme`, against the workspace's built packages.
