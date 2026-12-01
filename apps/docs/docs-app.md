# Docs app conventions (apps/docs)

The Vike SSG app served at docs.soroush.tech. Architecture mirrors the soroush.tech web
app's renderer (Emotion critical CSS, managed head tags) with the data layer removed:
every input is an in-repo glob over `packages/` and `content/` - no remote fetches, no MSW.

## Sections

Six per-package sections, independently versioned: `/design-system/`, `/markdown/`,
`/styled-system/`, `/mcp/`, `/ui-spec/` and `/cli/`. The registry in `src/common/nav.ts` drives the sidebars, the component
pages, and the drift tests; `sectionFor(pathname)` picks the active section.

## Structure

- `src/renderer/` - Vike renderer: SSR + Emotion critical CSS, managed head tags + CSP
  (`form-action` allows only the sandbox define endpoint), snapshot-aware robots default.
- `src/pages/<section>/...` - one folder per route. Pages are **e2e-only**: excluded from
  unit coverage; co-located `*.e2e.ts` cover them against the built output. Every section
  page's `+route.ts` goes through `sectionRoute()` and its `+config.ts` through
  `sectionPrerender()` (both read `process.env.DOCS_SECTION` at Vike config time - the
  `src` alias is unavailable there, so those two files import it **relatively**).
- `src/common/` - app chrome and helpers, unit-tested to 100%: `Layout`, `Navbar`,
  `DocsNav`, `DocPage`, `Readme` (+ link rewriting), `ReleaseNotes`, `VersionSwitcher`,
  `sectionPath`, `sectionRoute`.
- `src/mdx/` - the MDX element map (mirrors the markdown package's Preview),
  `MdxStoryDemo`, `MdxReadme`, and the README sources. Every component owns its page in
  its own package folder next to its README (`packages/design-system/src/<Name>/<Name>.mdx`)
  and the component route renders that page alone - `<StoryDemo of="Component/StoryExport" />`
  and `<Readme of="Name" part="intro" />` need no imports. Pages are mandatory:
  `nav.test.ts` guards the set against disk and a missing one fails the prerender.
- `src/demos/registry.ts` - the curated demo list. Each entry points a
  `<Component>/<StoryExport>` path at a design-system `*.stories.tsx` export; the
  registry globs every stories module (namespace + `?raw`) so the demo UI - rendering,
  controls, code synthesis, live editing, TS/JS toggle, sandbox export - comes from
  `@soroush.tech/story-demo`'s `StoryDemo`. `src/demos/scope.ts` is the identifier
  scope for live-edited code.
- `vite/sitemapPlugin.ts` - vendored sitemap generator (live builds only).

## Versioning

`DOCS_BASE` (vite base) + `DOCS_SECTION` are the only build hooks. A snapshot build
(`DOCS_SECTION=<pkg> DOCS_BASE=/<pkg>/<version>/`) prerenders that section alone at
section-relative routes, links ride the base via `sectionPath()`, cross-section links
escape to the live site, and every page defaults to noindex. `cd-docs.yml` is a reusable workflow
(`workflow_run` only fires from the default branch): `ci.yml` calls it for the live tree after `ci-ok` on a
`design-system-2x` push, and `cd-packages.yml` calls it to freeze a section from its release tag after a stable publish;
it refuses any ref but `design-system-2x` (tags are `@soroush.tech/<pkg>@x`, the MCP server's and
the command line's `@soroush.design/<pkg>@x`; a tag cut before its section had pages is skipped); `scripts/compose-docs-dist.mjs` composes the `docs-dist`
orphan branch (live root + `<pkg>/<version>/` snapshots + `versions.json`). GitHub Pages
serves that branch at docs.soroush.tech, so pushing it _is_ the deploy - there is no
publish step. `public/CNAME` carries the domain and `public/.nojekyll` keeps Pages from
running Jekyll over the build; both ride along in every build's output. The
`VersionMenu` reads `/versions.json` from the domain root (revalidated, not cached), so old
snapshots list newer releases; its "Latest" row names the newest version in that manifest
from a snapshot, and the build's own version on the live site.

What search engines are told about the archived pages is settled when the tree is composed, not
when a snapshot is built - a snapshot is frozen and cannot know what later releases add or drop.
`scripts/compose-docs-dist.mjs` ends `live` and `snapshot` by running
`scripts/canonicalize-docs-dist.mjs` over `docs-dist`. For each archived page
`<pkg>/<version>/<path>` the live page is `<pkg>/<path>`: where it exists, the archived page's
canonical and `og:url` are that page and it is `noindex,follow`; where it does not, the archived page
has no canonical, its own `og:url` and is `index,follow`, and a stub (`data-stub`, `noindex`, a zero
delay refresh and a canonical to the archived page) is written at the live URL so the removed page
does not 404 on GitHub Pages. Stubs are rebuilt every run and are never counted as live pages. The run
ends by checking the tree and fails the deploy on a canonical or stub that leads to no page, or a live
page that is `noindex`. Its tests are in `scripts/canonicalizeDocsDist.test.js`.

Only stable tags are archived, and a manual dispatch takes an optional `version` to backfill
one. Releases up to design-system 1.3.3 / styled-system 5.8.3 / markdown 1.2.2 were cut in
soroush-tech/core and their tags hold only `packages/` - no docs app. For those,
`scripts/legacy-docs-snapshot.sh` builds on the docs app of this repo as of a pinned commit
(the script's `LEGACY_SETUP`), so those snapshots have the current layout, with the tag's own
`.md` prose (READMEs, docs, release notes) laid over the setup's. Code, demos and props tables
are the setup's, since the layout needs components the old packages lack. A component the
release did not have yet is dropped from the registry.

## Rules

- Imports use the `src/`, `content/`, and `packages/` aliases. Never relative `../../`
  (the `+route.ts`/`+config.ts` exception above aside).
- Design-system imports use per-component subpaths (`@soroush.tech/design-system/Button`).
- All prose content - MDX included - must use ASCII punctuation (the repo-wide `aiwg`
  guard scans it).
- Never hardcode a section URL - build links with `sectionPath()` so snapshots stay
  self-contained.

## Verify

```sh
pnpm --filter @soroush.tech/docs test:coverage   # unit, 100% thresholds
pnpm --filter @soroush.tech/docs build           # SSG prerender - gates every page
pnpm --filter @soroush.tech/docs test:e2e        # Playwright against build/client
# Snapshot smoke (PowerShell: set env vars accordingly):
DOCS_SECTION=design-system DOCS_BASE=/design-system/9.9.9/ pnpm --filter @soroush.tech/docs build
```
