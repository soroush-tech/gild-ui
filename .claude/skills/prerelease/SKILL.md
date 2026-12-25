---
name: prerelease
description: How to ship a @gild-ui/* package (@gild-ui/cli included, or @gild-ui/mcp) through alpha -> rc -> stable on npm with the `channel` dropdown of CD · Packages, so a change is tried in our own apps before it reaches `latest`. Use when releasing a package, publishing an alpha or release candidate from a branch, promoting to stable, or pointing a consumer app at a prerelease.
paths: packages/**
metadata:
  internal: true
---

# Prerelease channel: alpha -> rc -> stable

A release that changes behaviour or API goes alpha -> rc -> stable. Only a maintenance or
docs-only PATCH may go straight to stable.

`package.json` always holds the **target** version (`2.0.0`) - never a prerelease. The
**CD · Packages (npm)** dispatch has a `channel` dropdown, and the workflow
(`scripts/prerelease-versions.mjs`) turns the target into the published version in its own
checkout:

| channel  | Published as    | npm dist-tag | Run from                        | GitHub Release |
| -------- | --------------- | ------------ | ------------------------------- | -------------- |
| `alpha`  | `X.Y.Z-alpha.N` | `alpha`      | any branch whose `ci-ok` passed | none           |
| `rc`     | `X.Y.Z-rc.N`    | `rc`         | `main`                          | pre-release    |
| `stable` | `X.Y.Z`         | `latest`     | `main`                          | release        |

`N` is one above the highest `X.Y.Z-<channel>.N` already on npm, `0` when there is none -
nobody edits it.

## Rules

- A breaking target of the Gild UI family needs its `migrate` step before the first alpha: see the `migrations` skill.

- Pick the target by the semver rule in the [`release-notes`](../release-notes/SKILL.md) skill
  and bump `package.json` to it once, before the first alpha. It stays there through every alpha
  and rc.

  ```jsonc
  // ✗ a prerelease in package.json - the workflow refuses it
  "version": "2.0.0-alpha.1"
  // ✓ the target; the dispatch adds the suffix
  "version": "2.0.0"
  ```

- One notes file per target: `release-notes/X.Y.Z.md` - never one per alpha or rc. It must exist
  from the first alpha (the workflow checks the target's file on every channel), and it grows as
  the alphas go: update it with each change rather than adding a file. An rc's GitHub
  pre-release shows it, so it is complete before the first rc.
- A prerelease never lands on `latest` - the workflow publishes with `--tag <channel>` and fails
  the run if `latest` ever points at a prerelease. That is also why the
  `check:release-notes` gate keeps passing: it compares `package.json` with `latest` only.
- The `lockstep` packages (root `package.json`: core, hooks, react, react-markdown, react-native, react-native-markdown,
  react-hybrid, vue, vue-markdown, next, and the command line, cli) share one
  version and publish together: dispatching one of them publishes the set, and a run with only
  some of them fails unless the rest is already on npm. Bump all of them and add each one's notes file.
- Publish dependencies first (a package before the ones that depend on it): `workspace:^` publishes
  as `^<sibling's version>`, so a prerelease run points each workspace dependency at its newest
  prerelease on the same channel, and stops with "publish X first" when there is none; a
  stable run stops the same way when the dependency's version isn't on npm. `all`
  and `gild-ui` (the family: the root `lockstep` list, plus `releaseWithFamily` - `@gild-ui/mcp`, which keeps its own version) order the run themselves.
- A package whose target is already on npm is skipped in every channel (alpha, rc and stable), whatever
  was dispatched, with a notice - never a failure. If every package is skipped the run ends green and
  publishes nothing. A lockstep run may hold only part of the set when each missing member is already
  on npm at the shared version (react-native alone, when core, hooks and react are released).
- Consumers never get a prerelease by accident: `^1.3.4`, `^2.0.0` and `@latest` skip
  prereleases. An app opts in by tag or exact version.

## A new package: its name on npm first

The workflow publishes through npm's trusted publisher, with no token, and npm sets one up only for a
package that exists. So before the first alpha of a new package:

1. `pnpm placeholder '@gild-ui/<name>'` (quoted in PowerShell) writes its `0.0.0` - a package.json, a
   README saying the name is reserved for Gild UI, the license - into a temporary folder and prints
   the `npm publish` command. It publishes nothing: Claude never publishes.
2. The owner runs that command (npm asks for the one-time code).
3. The owner sets up the trusted publisher of the package on npmjs.com: organization `soroush-tech`,
   repository `gild-ui`, workflow `cd-packages.yml`, environment `cd-packages`.

Then its alphas go as any other package's; `pnpm gen:publish-options` has put it in the `package`
list of the workflow.

## Publish an alpha (test a PR before it merges)

1. Bump `package.json` to the target on the feature branch (once), commit; the user pushes and
   opens the PR.
2. CI must be green: `ci-ok` on the branch's latest commit. You can dispatch at once - the run
   waits for CI (up to 30 min) and publishes when it passes, or fails if it doesn't.
3. The user dispatches **CD · Packages (npm)**: _Use workflow from_ the branch, `package`
   (dependencies first), `channel: alpha`.
4. In each consumer app: `pnpm add @gild-ui/<pkg>@alpha`, then test there.
5. Something wrong: fix, push, wait for green CI, dispatch again - the next `alpha.N` follows.

## Publish a release candidate

1. Merge the PR (the target and `release-notes/X.Y.Z.md` in it).
2. Dispatch from `main` with `channel: rc`, dependencies first.
3. Consumers: `pnpm add @gild-ui/<pkg>@rc`. A fix is a PR to `main`, then another `rc`.

## Promote to stable

1. Dispatch from `main` with `channel: stable`, dependencies first - same `package.json`, no
   commit needed.
2. `npm view @gild-ui/<pkg> dist-tags`: `latest` is `X.Y.Z`. The same run deploys the docs to
   gild-ui.soroush.design (`cd-docs.yml`): they describe the stable release, so an alpha or an rc
   never deploys them.
3. Consumers move from the tag to `^X.Y.Z`. The next change needs a new target.
4. `pnpm deprecate-alpha`: deprecates every alpha whose release is now on npm, in every
   package, pointing each at `^X.Y.Z` (it asks for npm's one-time code; `--dry-run` only lists).
5. For a stable release of the family, keep its docs for the MCP server: on `main`, run
   `pnpm --filter @gild-ui/mcp snapshot` and commit `packages/mcp/versions/X.Y.Z.json`, so a tool
   given `version: "X.Y.Z"` still serves them after the repo moves on (`packages/mcp/mcp.md`,
   "Keeping a release's docs").

## Once per repo

The `cd-packages` environment (repo Settings -> Environments -> Deployment branches) must allow
the branches alphas come from (e.g. `feat/*`, `fix/*`, `chore/*`); `main` alone blocks every
branch alpha before it starts.
