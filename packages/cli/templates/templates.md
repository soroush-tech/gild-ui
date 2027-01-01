# The starters' templates

`create` writes an app from these files. Each framework has a folder, and each language a folder
in it: `<framework>/ts/` is written by hand, and `<framework>/js/` is made from it - by the
package's build and its tests - and kept out of git.

## Layers

A framework's TypeScript folder holds layers, laid in this order, each over the ones before it:

1. `base/`: the isomorphic app, with no library and no sample data.
2. `<rendering>/`: the files a rendering writes in place of the base's, such as `ssr/`.
3. `sample-data/`: the items pages.
4. `with/<library>/`: a library's own files, in the order `create` offers the libraries.

A file a later layer has takes the place of the same file below it. A file left empty once its
markers are applied is not written, so a whole file can sit inside one `@if`.

## The recipes of `add`

`add/ts/<library>/` holds what `add <name>` writes into an app that exists: no layers, one folder per
library. A file under its `src/` goes in the app's code folder (the one that holds init's `theme/`),
any other, as `_env`, in the app's root. Its markers read `ts` or `js`, `react` or `vue` (the app's UI), `next` (an app of Next.js), `nuxt` (a Nuxt app)
and `vitest` (an app that tests with Vitest), and `__CODE__` is the code folder (`src/`, or none).

## Markers

A line of its own, in the comment the file's language has, keeps or drops the lines up to the
next marker:

```tsx
// @if tanstack-query
import { useQuery } from '@tanstack/react-query'
// @elif swr
import useSWR from 'swr'
// @else
import { useState } from 'react'
// @endif
```

- In JSX and in an `.astro` page: `{/* @if msw */}` ... `{/* @endif */}`. In Markdown:
  `<!-- @if msw -->`. In a Vue component, `// @if` in its `<script>` and `<!-- @if -->` in its
  `<template>` or around a whole block (a file left empty is not written).
- A Vue component's props are declared twice when typed: `defineProps<...>()` in `// @if ts`, and the
  runtime form in `// @else`, since taking the types out of the first leaves no props.
- A condition holds names, `!`, `&&`, `||` and parentheses. The names are the app's rendering
  (`isomorphic`, `ssr`, `spa`, `ssg`), its libraries (`tanstack-query`, `msw`, ...),
  `sample-data`, and `ts` or `js`.
- **Every branch is whole** - a statement, a JSX element, a list item - so the file parses with
  all its branches in it: the formatter reads it, and so does the JavaScript build. A name
  declared in two branches is fine; a tag opened in one branch and closed in another is not.
- **What only TypeScript has goes in `// @if ts`** when taking the types out would leave something
  behind: the doc comment over an interface, the blank line before a type. `// @if ts` and
  `// @else` also hold two forms of a statement whose JavaScript is not its TypeScript stripped.

## The setup module comes first

Every entry a starter writes imports `src/theme/setup` (init's, which calls `setup()` as it loads)
before any other import, or calls `setup()` in a hook that runs before the app renders: the modules an
entry imports run after it, so a page that styles as it loads (`StyleSheet.create` at its top) finds
the engine configured. A comment may stand above the import; no marker may put another import before
it. The tests import it first too. No starter's `package.json` says `"sideEffects"`, which would let a
bundler drop the import. `src/create/starters.test.ts` checks both.

## Placeholders

`__TITLE__` (the app's title), `__TITLE_STRING__` (the title, quoted for a string in single
quotes) and `__SCHEME__` (`light` or `dark`). A path a text names is written as TypeScript's
(`src/theme/themes.ts`): the JavaScript build turns it to `.js`.

## Names npm would drop

`_gitignore` is written as `.gitignore`, and `_env` as `.env`.

## The JavaScript templates

The package's build, and its tests' setup, make `<framework>/js/` from `<framework>/ts/`
(`scripts/gen-templates.mjs`): it takes the types out of each
`.ts` and `.tsx` file, of an `.astro` file's frontmatter and of each `<script lang="ts">` of a `.vue`
file, which loses its `lang` (`ts-blank-space`), drops a line that
held only types, turns the paths a text names and the file names to `.js` and `.jsx`, leaves out
`tsconfig.json` and `.d.ts` files, and formats the result. `pnpm build` runs it before the code is
built, so the published package holds both languages, and so do the tests, in their global setup.

Lint skips the templates, since a template is not a program until its markers are applied; the
formatter reads the TypeScript ones. The apps they write are checked as the fixtures in
`type-tests/create-*`.
