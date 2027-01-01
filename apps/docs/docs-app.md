# Docs app conventions (apps/docs)

The Vike SSG app served at gild-ui.soroush.design. Architecture mirrors the soroush.tech web
app's renderer (critical CSS from the styling engine's cache, managed head tags) with the data layer removed:
every input is an in-repo glob over `packages/` and `content/` - no remote fetches, no MSW.

## Sections

Nine per-package sections, independently versioned: `/react/`, `/react/markdown/`, `/vue/`,
`/vue/markdown/`, `/react-native/`, `/react-native/markdown/`, `/react-hybrid/`, `/cli/` and
`/mcp/`. The site is about Gild UI alone: `@gild-ui/docs-content` also describes `styled-system`
and `ui-spec` (the MCP server reads them), and those packages get docs of their own elsewhere.
`SITE_SECTIONS` in `src/common/siteSections.ts` names the site's sections - the app's
`DocsSection` type is that list - and `sitePages()` keeps the pages of `docsPages()` that are on
the site, for the redirects and the route checks. A section has an id (`react`, `markdown`, ...: its route
folder, `DOCS_SECTION` and its key in `versions.json`) and a route, where it is on the site
(`sectionRoutes.ts` in `@gild-ui/docs-content`). The registry in `src/common/nav.ts` drives the
sidebars, the component pages, and the drift tests; `sectionFor(pathname)` picks the active section -
the one with the longest route that holds the path, so `/react/markdown/Editor/` is the markdown
section's and not React's.

The sections of Vue, React Native, their markdown packages and React Hybrid (`@gild-ui/react-hybrid`,
the components written once for the web and React Native) are built as the command line's is: an
overview (the package README), the release notes, and a page per component - its README, under a line
that links the React page of the same component (`ReactCounterpart`). The site is a React app that
does not run their code: no live demos, and the props are the React page's, the same by design.
`platformSections` in `@gild-ui/docs-content` lists their components (the entry points whose folder has
a README: a family, such as React Hybrid's `Tabs`, by the README at the top of its folder) and the
members of each family (the READMEs in its folder, `Accordion/AccordionSummary/README.md`, its
primary's among them), a page each under the family's: `/vue/Accordion/AccordionSummary/`, as a
member of a React family has. An entry point that is no component (React Hybrid's `ThemeProvider`, `useTheme`, `styled`) links the
React docs page that describes it (`reactDocsOf`), and one React has no counterpart of (`animated`)
links nothing (`platformOnly`).

## Routes

**A page's route is the import path under its platform.** The route of a thing is the path an app imports it from, with the hooks and the markdown package grouped under `/react/`, and the page's content is that thing's own markdown file. The URLs are
frozen from the first publish of the site, so no route is renamed after it.

| An app imports                                                      | The docs page                           | Content                                           |
| ------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------- |
| `@gild-ui/react/Button`                                             | `/react/Button/`                        | the component's README and MDX page               |
| `@gild-ui/react/Table` and its `TableCell`                          | `/react/Table/TableCell/`               | the member's README                               |
| `@gild-ui/react/useTheme` and the other names of the styling system | `/react/theme/`, `/react/style/`        | `docs/theming.md`, `docs/style.md` of the package |
| `@gild-ui/react/engine`                                             | `/react/engine/`                        | `docs/engine.md` of the package                   |
| `@gild-ui/react/server`, and `@gild-ui/next`                        | `/react/server/`, `/react/next/`        | `docs/server.md`, `docs/next.md` of the package   |
| `@gild-ui/react-markdown/Editor`                                    | `/react/markdown/Editor/`               | the markdown package's README                     |
| `@gild-ui/hooks/useDebounce`                                        | `/react/hooks/useDebounce/`             | its section of the hooks README                   |
| `@gild-ui/vue/Button`, `@gild-ui/react-native/Button`               | `/vue/Button/`, `/react-native/Button/` | the component's README                            |
| `@gild-ui/react-hybrid/Button`, `@gild-ui/react-hybrid/useTheme`    | `/react-hybrid/Button/`                 | the component's or the entry point's README       |
| `@gild-ui/vue/Accordion` and its `AccordionSummary`                 | `/vue/Accordion/AccordionSummary/`      | the member's README                               |
| `@gild-ui/vue-markdown/Preview`                                     | `/vue/markdown/Preview/`                | the component's README                            |
| the Nuxt module, `@gild-ui/nuxt`                                    | `/vue/nuxt/`                            | its README (`platformGuides` of `platforms.ts`)   |
| a package of no platform: `@gild-ui/cli`                            | `/cli/`                                 | its README and release notes                      |
| the MCP server, `@gild-ui/mcp`                                      | `/mcp/`                                 | its README and release notes                      |

- **The platform is the first segment.** A package that is not part of a platform keeps its
  own name: `/cli/...`, `/mcp/...`, later `/core/...`.
- **A capitalised segment is a component, exactly as exported**: `/react/Button/`. A lowercase one is
  an entry point that is not a component (`/react/engine/`), a guide whose URL is indexed (`/react/theme/`, `/react/style/`, `/react/utils/`: the names they document are entry points of their own, or `@gild-ui/core`'s), a package grouped under the platform
  (`/react/markdown/`), or a page that is not an entry point at all: the guides
  (`/react/installation/`, `/react/usage/`, `/react/customization/`), `/react/components/` (the
  index of the components) and `/react/releases/`. A guide is never named like an entry point.
- **A component's pages are under its page**: `/react/Button/specs/` (props, tokens, defaults) and
  `/react/Button/accessibility/`, the tabs of its page. `specs` and `accessibility` are lowercase, so
  no export takes their path.
- **A member of a family is under the entry it is imported from**: `TableCell` is exported by
  `@gild-ui/react/Table`, so its page is `/react/Table/TableCell/`. If the library later
  exports a nested entry point, the path is that import path and nothing else changes.
- **A lowercase form of a component path redirects to the capitalised page**, because the host (a
  Cloudflare Worker's static assets) tells paths apart by case: `/react/button/` goes to `/react/Button/`. `emitRedirects.ts` writes
  the `_redirects` file of the build from the same list of pages as the sitemap (the slash and the
  no-slash form of every rule: about 400 of the 2000 static rules the host takes). Two pages that
  differ only by case are an error.
- **A path ends in a slash**, as the prerendered `<path>/index.html` does; the host sends the path
  without it to the one with it.
- **The list of pages is derived, not kept twice.** `docsPages()` in `@gild-ui/docs-content`
  builds it from the registry; its test holds it to the entry points of `@gild-ui/react`,
  `hooks` and `react-markdown` (their `package.json`): every entry point has exactly one page at its path (the names of the styling system, `stylingEntries` in the registry, are covered by the guide that documents them), and every
  capitalised page is an entry point or an export of one. The built output is held to the same list by
  `routes.e2e.ts` (exact names, the sitemap, no broken link, no link to a path of the former site).
- **Adding a thing**: a new component is registered in `registry.ts` and has its README and MDX page; a
  new entry point that is not a component needs a page - add it to `entryGuides` with the file of the
  library's `docs/` that is its page; a package of another platform that one page covers (the Nuxt
  module, `/vue/nuxt/`) is in `platformGuides` of `platforms.ts`, with the file that is its page, and
  has a route folder of its own (`src/pages/vue/nuxt/`); a library mounted under the platform is either a section with a
  route of `react/<name>` in `sectionRoutes.ts` (`markdown`), or, for the hooks, a list in
  `reactHooks` of `registry.ts`: `/react/hooks/` is the hooks README and `/react/hooks/<useName>/`
  its `## <useName>` section (`hookSection`). A hook is an entry point of the library, a section of its
  README and an item of that list together; the route and registry tests name what is missing.
- **Vike routes**: `/react/@name`, `/react/@name/specs`, `/react/@name/accessibility` and
  `/react/@name/@member` are Route Strings; the static ones (`/react/releases`, `/react/markdown/@name`)
  rank above the parameterised ones. Every page is prerendered from `+onBeforePrerenderStart`.

## Structure

- `src/renderer/` - Vike renderer: SSR + critical CSS from the styling engine's cache, managed head tags + CSP
  (`form-action` allows only the sandbox define endpoint), snapshot-aware robots default.
- `src/pages/<section>/...` - one folder per route (`react/@name/specs` is `/react/Button/specs/`). Pages are **e2e-only**: excluded from
  unit coverage; co-located `*.e2e.ts` cover them against the built output. Every section
  page's `+route.ts` goes through `sectionRoute()` and its `+config.ts` through
  `sectionPrerender()` (both read `process.env.DOCS_SECTION` at Vike config time, where
  Vike's bundler resolves `#src/...` and the `packages/` path of `tsconfig.app.json`).
- `src/common/` - app chrome and helpers, unit-tested to 100%: `Layout`, `Navbar`,
  `DocsNav`, `DocPage`, `Readme` (+ link rewriting), `ReleaseNotes`, `VersionSwitcher`,
  `sectionPath`, `sectionRoute`.
- `src/mdx/` - the MDX element map (mirrors the markdown package's Preview),
  `MdxStoryDemo`, `MdxReadme`, and the README sources. Every component owns its page in
  its own package folder next to its README (`packages/react/src/<Name>/<Name>.mdx`)
  and the component route renders that page alone - `<StoryDemo of="Component/StoryExport" />`
  and `<Readme of="Name" part="intro" />` need no imports. Pages are mandatory:
  `nav.test.ts` guards the set against disk and a missing one fails the prerender.
- `src/demos/registry.ts` - the curated demo list. Each entry points a
  `<Component>/<StoryExport>` path at a design-system `*.stories.tsx` export; the
  registry globs every stories module (namespace + `?raw`) so the demo UI - rendering,
  controls, code synthesis, live editing, TS/JS toggle, sandbox export - comes from
  `@gild-ui/story-demo`'s `StoryDemo`. `src/demos/scope.ts` is the identifier
  scope for live-edited code.
- `vite/sitemapPlugin.ts` - vendored sitemap generator (live builds only).

## Versioning

The site is gild-ui.soroush.design, the documentation of Gild UI: a Cloudflare Worker of static
assets, `gild-ui-docs` (`wrangler.jsonc`: the build's `build/client`, the `404.html` page, and the
custom domain, whose DNS record and certificate wrangler creates on the first deploy). It deploys
after a stable release: `cd-packages.yml` calls `cd-docs.yml` once a stable run from `main` has
published, never after an alpha or an rc, and `cd-docs.yml` can be run by hand from `main` to
deploy again. CI only builds it, in the `docs` job of `ci.yml`. The former
site, docs.soroush.tech, documents the former package and is frozen: nothing here refers to it.

`DOCS_BASE` (vite base) + `DOCS_SECTION` are the build hooks of a section snapshot
(`DOCS_SECTION=<id> DOCS_BASE=/<route>/<version>/` prerenders that section alone, noindex). The
`VersionMenu` reads `/versions.json` at the domain root (`{ "<section>": ["<version>", ...] }`,
newest first); with none, or an empty list, it shows the live version alone. Until the deploy
writes one, the build ships an empty manifest, `public/versions.json` (`{}`), so the menu's fetch
is not a 404.

What the deploy (#147) has to provide, as the former one did: the snapshot of each release, built
from the section's release tag (`<npm name>@<version>`, found per section from `sections.json`'s
`npm`), and the `versions.json` manifest it writes. Neither is in this repo any more.

## Rules

- An import that climbs more than one folder goes through an alias, never a relative `../../`:
  `#src/...` for the app's own `src/` (the `imports` of its `package.json`, read by tsc, Vite and
  Vike; `#repo/...` there is the repository's root, for `scripts/checkSkills.test.js`), `content/...` and `packages/...` for the rest (`paths` of `tsconfig.app.json`, and
  `resolve.alias` of `vite.config.ts` and `vitest.config.ts`: `import.meta.glob('packages/...')`
  reads only `resolve.alias`). There is no bare `src/...` alias: Vite's aliases are global and
  would capture the `src/...` of a package the app compiles.
- Design-system imports use per-component subpaths (`@gild-ui/react/Button`).
- All prose content - MDX included - must use ASCII punctuation (the repo-wide `aiwg`
  guard scans it).
- A README's links are resolved from its file. `<Readme file>` (and `DocPage`'s) is the file the
  source is, from the repo's root; `readmeLinkTarget` of `@gild-ui/docs-content` resolves each
  relative link against it, as GitHub does, and sends it to the page that file is (`pageOfFile`: a
  component's or a member's README, a package's README, a doc of the React package, the folder of
  an entry point a doc documents), a folder by the README in it or, for a family's folder, by its
  primary's; a file the site has no page of goes to GitHub. The MCP server and `llms.txt` make the
  same links absolute (`absoluteReadmeLinks`). `checkRoutes.ts` fails the build on a link of a
  built page that leads nowhere, a relative one resolved against its page (`brokenLinksOf`).
- Never hardcode a section URL - build links with `sectionPath()` (and the path of a component with `componentPagePath()` and its kin) so snapshots stay
  self-contained.

## Verify

```sh
pnpm --filter @soroush.design/docs test:coverage   # unit, 100% thresholds
pnpm --filter @soroush.design/docs build           # SSG prerender - gates every page
pnpm --filter @soroush.design/docs test:e2e        # Playwright against build/client
# Snapshot smoke (PowerShell: set env vars accordingly):
DOCS_SECTION=react DOCS_BASE=/react/9.9.9/ pnpm --filter @soroush.design/docs build
```
