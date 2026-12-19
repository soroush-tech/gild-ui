# AI surface

How Gild UI reaches AI coding tools: an MCP server on two transports, an
`llms.txt` on the docs site, and two skills (house style and WCAG accessibility), installed with
`npx skills add` for any agent or as part of a Claude Code plugin. All of them are generated from the same repo sources,
so none of them can drift from the library they describe.

For the consumer-facing view - how to connect and what the tools do - see
[`README.md`](./README.md). This document is the contributor's view.

---

## The pieces

| Piece                                | Lives in                        | Ships via                                             |
| ------------------------------------ | ------------------------------- | ----------------------------------------------------- |
| MCP server (hosted)                  | `packages/mcp/src/worker.ts`    | Cloudflare Worker at `mcp.gild-ui.soroush.design`     |
| MCP server (local)                   | `packages/mcp/src/bin.ts`       | `npx -y @gild-ui/mcp` (npm, public)                   |
| Docs page (`/mcp/`)                  | `apps/docs/src/pages/mcp/`      | The docs site: `README.md` and the release notes      |
| `llms.txt` / `llms-full.txt`         | `apps/docs/scripts/emitLlms.ts` | The docs build, into `build/client`                   |
| Claude Code plugin (`gild-ui`)       | `plugins/gild-ui/`              | `.claude-plugin/marketplace.json` at the root         |
| House-style skill (`gild-ui`)        | `plugins/.../skills/gild-ui/`   | The plugin, and `npx skills add soroush-tech/gild-ui` |
| Accessibility (WCAG) skill           | `plugins/.../skills/wcag/`      | The plugin, and `npx skills add soroush-tech/gild-ui` |
| Shared registry and README splitting | `packages/docs-content/`        | Private workspace package                             |

`@gild-ui/docs-content` is the seam. It owns the component taxonomy and the
`splitReadme` / `stripReadmeChrome` / `kebabCase` helpers, and `apps/docs/src/common/nav.ts`
re-exports it. The docs site, `llms.txt`, and the MCP server therefore all describe one
library from one registry - which is the whole point of the package existing.

## The hosted endpoint

The Worker (`soroush-mcp`, `wrangler.jsonc`) serves the root of `https://mcp.gild-ui.soroush.design`,
the address every doc gives. `handleRequest` in `worker.ts` routes it:

| Request                                             | Answer                                                       |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `POST /`                                            | MCP (streamable HTTP, stateless, JSON responses)             |
| `GET /` with `Accept` naming `text/event-stream`    | 405: the server offers no stream                             |
| `DELETE /`, or any other method on `/`              | 405: there is no session to close                            |
| any other `GET /` (a browser, `curl`), `/index.txt` | The landing text (`renderLanding`)                           |
| `OPTIONS`, on any path                              | 204 with the CORS headers                                    |
| `/mcp`, any method                                  | MCP, as before: the former endpoint, kept and not documented |
| any other path                                      | 404                                                          |

The landing text names `@gild-ui/mcp`'s version, how to connect, the docs page
(`gild-ui.soroush.design/mcp/`), and the number of components and guides of the bundle with the
family's version and each package of `PACKAGES` on a line of its own. Both versions come from the
bundle: `version` is `@gild-ui/react`'s, `serverVersion` `@gild-ui/mcp`'s, which is also the
`serverInfo.version` of `initialize` on both transports.

## Which skills are public

`npx skills add soroush-tech/gild-ui` reads two places: `.claude/skills/` and, through
`.claude-plugin/marketplace.json`, the plugin's `skills/` folder. It lists every skill with a
`name` and a `description`, and hides one whose frontmatter has `metadata.internal: true`.

- **Public:** only what is in `plugins/gild-ui/skills/` - today
  `gild-ui` and `wcag`, each named after its folder. `wcag` is the app-facing
  copy of the internal `.claude/skills/wcag/`: the same rules, with this repo's paths and
  Storybook setup turned into guidance for an app. A change to one is weighed for the other.
- **Internal:** every skill in `.claude/skills/`. They are for working on this repo, so each
  has a `name` and `metadata.internal: true`. A skill without a `name` is skipped with a warning
  that prints our path to whoever runs the command.

`pnpm check:skills` (`scripts/check-skills.mjs`) enforces both, in `.husky/pre-commit` and in
CI's lint job. An outside update command - Vike's, which rewrites `.claude/skills/vike/` - can
drop the mark or write a copy into the plugin; the check is what catches it. To make a skill
public, move it into the plugin's `skills/` and add its name to `PUBLIC_SKILLS` in the script.

## What the server serves

The server is named `gild-ui`, and serves all seven libraries of Gild UI. The `package` a tool takes
(and a component record's `pkg`) is the package's npm name without its scope: `react`,
`react-markdown`, `vue`, `vue-markdown`, `react-native`, `react-native-markdown` and `react-hybrid`.

- **Components.** `@gild-ui/react` and `@gild-ui/react-markdown` come from the registry of
  `@gild-ui/docs-content`. Vue, React Native, their markdown packages and React Hybrid come from
  their folders:
  every `src/<Name>/README.md` is a component (`platformComponentNames`), so one is served as soon as
  its README is written, with no list to update here. A component of those packages has the props
  of the React one of the same name: when its README has no props reference of its own, its `api`
  is the React component's, with a line that says so (`reactProps`). An entry point React documents
  on a page of its docs (`ThemeProvider`, `useTheme`, `styled` of React Hybrid) points at that page
  (`reactDocsOf`); React Hybrid's `animated`, which React has no counterpart of, has no `api`.
- **The same name in several packages.** `get_component` takes a `package`; without one, a name
  resolves to the React component. `search_docs` says the package of each component it finds.
- **Docs.** The guides of `@gild-ui/react`; `gild-ui-overview` (the README of `@gild-ui/react`),
  `markdown-overview`, and `<package>-overview` for the five others; `<package>-release-notes` for
  each of the seven, the newest first. The `setup` guide is React's, followed by the opening section
  of the READMEs of `@gild-ui/vue`, `@gild-ui/react-native` and `@gild-ui/react-hybrid`: the
  install, the themes file with its registration, and `configure`.

## Content pipeline

`pnpm --filter @gild-ui/mcp gen` reads the repo and writes
`packages/mcp/src/generated/content.ts`, which both bundlers inline. Nothing is read
from disk at runtime.

| Content           | Source of truth                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Component records | `packages/*/src/*/README.md`, split into `intro` / `api` / `examples`                                        |
| Package docs      | Each package's `README.md` and `release-notes/*.md`                                                          |
| Token contract    | `darkTheme` in `packages/core/src/theme/darkTheme.ts` (`baseTheme` with its colors), imported and serialized |
| Guides            | `packages/react/docs/`, `apps/docs/content/docs/`                                                            |
| Consumer refs     | `packages/react/docs/consumer/`                                                                              |

Two consequences worth knowing:

- **A component's README is its API documentation.** `get_component` with `part: "api"`
  returns everything from the README's `## ...Props` heading to `## Examples`. A README
  that loses that heading silently loses its API section - `pipeline.test.ts` asserts
  which components legitimately have none (`Backdrop`, `Toolbar`), so a third one
  appearing fails the suite.
- **A new theme scale needs no change here.** `buildTokens` serializes whatever
  `darkTheme` holds, and a test compares the serialized scale names against the live
  object, so a dropped scale fails rather than disappearing quietly.

Relative links in READMEs and docs (`../View/`, `./Accordion/README.md`) are rewritten to
absolute URLs by `absoluteReadmeLinks` of `@gild-ui/docs-content`, the rewriting the docs site
does, because a caller reading them outside the repo cannot resolve `../`: each is resolved from
the file it is in, to the page of the site that file is, or to the file on GitHub when the site has
none. A path of the site (`/react/theme/`) becomes a URL of it too.

## Generated files, and which are committed

| File                                    | Committed? | Guard                                   |
| --------------------------------------- | ---------- | --------------------------------------- |
| `packages/mcp/src/generated/content.ts` | No         | Regenerated by every build and test run |
| `plugins/**/skills/**/references/*`     | **Yes**    | `pnpm gen:plugin-refs --check`          |

The plugin's references are committed because users install the plugin from git and
never run a build. That makes them driftable, so the check runs in `.husky/pre-commit`
and in CI's lint job. After changing a component README, a token, or anything under
`packages/react/docs/consumer/`, run:

```sh
pnpm gen:plugin-refs
```

and commit the result.

## Deploying

The Worker and the npm package are released separately, both manually:

- **Worker** - `CD · MCP (Cloudflare)` (`workflow_dispatch`, main only). It deploys
  whatever main currently documents, since the bundle is baked at build time.
- **npm** - the usual `CD · Packages (npm)` dispatch, which gates on
  `packages/mcp/release-notes/<version>.md`.
- **`llms.txt`** - no separate deploy. The docs build emits it into `build/client`, and
  `CD · Docs` composes and ships that tree.

## Testing

`packages/mcp` tests the protocol, not just the renderers: `server.test.ts` drives a
real SDK `Client` over `InMemoryTransport`, and `worker.test.ts` posts JSON-RPC at
`worker.fetch()`. The pipeline tests run against the real repo, so they double as a
lint on the docs sources.

## Gotchas

- **The bin is ESM-only.** Its top-level `await` has no CJS equivalent, so
  `tsdown.config.ts` builds `index` dual-format and `bin` as ESM alone.
- **The bundle is a module, not JSON.** The dts generator cannot trace a `.json`
  import, so `pipeline/emit.ts` renders a typed `.ts` module instead.
- **`vite.config.ts` cannot import `docs-content`.** Vite executes the config in Node
  with workspace dependencies left external, and this package exports TypeScript
  source. That is why `llms.txt` is emitted by a `tsx` post-build script rather than a
  Vite plugin like `sitemapPlugin.ts`.
- **The Worker is stateless.** Each request builds a fresh server and transport, so a
  reused isolate cannot leak one caller's session into another's.
