# The step `gild-ui-0.2.0`

Moves an app from Gild UI 0.1.x to 0.2.0. 0.2.0 is a minor below 1.0.0, so the family moves
together; an app's code does not change, and nothing in it is edited.

## Files

| File                              | What it holds                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `index.ts`                        | The `MigrationStep`: the packages it starts from, the moves, the follow-up line   |
| `transferList.ts`                 | The report: every place an app uses `TransferList`                                |
| `fixtures/<name>/before`, `after` | An app on 0.1.0 and what the step must make of it; `reports.json` is what is left |

## Where it starts

`from.package` is a list: `@gild-ui/react` and the other packages of the family released at 0.1.x
(`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-markdown`, `@gild-ui/react-native`,
`@gild-ui/react-native-markdown`, `@gild-ui/vue`, `@gild-ui/vue-markdown`), so an app of only one of
them takes the step. `@gild-ui/react-hybrid` is new in 0.2.0: no app is on it at 0.1.x. The runner
reads the list (`startPackages` and `endOf` of `chain.ts`): an app on any of them is on its own
package at 0.2.0 after the step, so a second run says it is already there.

## What it changes

package.json only: the runner sets `@gild-ui/react` and the app's own package to `0.2.0` where the
app lists them, and the step every other package of the family it lists, each in its section and in
the app's range style (`rangeFor` of `versions.ts`: `0.1.0` -> `0.2.0`, `~0.1.0` -> `~0.2.0`, `^` kept).

## What it reports

`CMP-012` (after the ids of the first step's inventory, so a code names one kind across the steps),
for each place of a file that uses `TransferList` of `@gild-ui/react`, `@gild-ui/vue` or
`@gild-ui/react-native`, imported from its entry or the package's root: an element, a reference (a
call that takes it, `h(TransferList)`, `styled(TransferList)`, a `components` entry), a default or
namespace import of the entry, an `import()` of it, an export of it, and an import that nothing in
the file uses. Its lists have no padding or shadow of their own any more, which they had by mistake
in 0.1: an app that relied on the 16px padding inside them adds it with `slotProps.list` or
`theme.components.TransferList.styleOverrides.list`. A source file is read with the parser of the
first step (`source.ts` there); a Vue single-file component has each `<script>` read the same way,
and its template searched for the tags of the names they import (`TransferList`, `transfer-list`),
its comments left out. A file that does not parse is reported (`PARSE`). The 0.1.x packages of Vue
and React Native had no `TransferList`, so in practice the items are a React app's.

What no line shows - the fixes of 0.2.0 that change what an app shows (an AppBar's size, a
TextInput's `inputProps`, a ContextMenu's `onClose`, a ToggleButtonGroup right to left, Vue's
`styled` over a component) - is the step's `followUp`, a link to the list in the command line docs.

## Fixtures

`family` is a React app with markdown, the core and the hooks; `vue-only` and `react-native-only`
list one platform package each and nothing of React; `transfer-list` is a React app that uses
`TransferList` in each shape the report reads. `step.test.ts` runs the step over each `before`,
compares the files and the reports with `after` and `reports.json`, and moves a copy through the
runner twice: the second run changes nothing. `half-moved` lists `@soroush.tech/design-system` 2.x
and `@gild-ui/vue` 0.1: the runner starts from the oldest, so it takes the first step and then this
one, which reports the `TransferList` the first moved to `@gild-ui/react`; its `reports.json` names
each report's step. `half-moved-react` lists `@soroush.tech/design-system` 2.x and `@gild-ui/react`
0.1, with a file that still imports the old package: the first step is still to take, though the app
lists the package it ends on. Another file reads the old `package.json` by path, so the first step
keeps the package, and the second run knows the step was taken from the imports. After a change of the step,
`UPDATE_FIXTURES=1 pnpm vitest run` writes `after` and `reports.json`: read the diff.
