# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Behavioral guidelines

### 1. Think before coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.

### 2. Propose before implementing

**Always present a plan and wait for confirmation before writing code.**

Cover: which files change, what changes in each, why. Then wait for explicit approval.

Exception: self-evident one-liners (typo fix, missing import).

### 3. Simplicity first

**Minimum code that solves the problem. Nothing speculative.**

- No features, abstractions, or error handling beyond what was asked.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 4. Surgical changes

**Touch only what you must. Clean up only your own mess.**

- Don't refactor, reformat, or "improve" adjacent code.
- Remove imports/variables/functions that YOUR changes made unused.
- Match existing style.
- If you notice unrelated dead code, mention it - don't delete it.

### 5. Goal-driven execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals: "Fix the bug" → "Write a test that reproduces it, then make it pass."

- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

### 6. Test coverage after implementation

**After any implementation, run `pnpm test:coverage` and verify 100% on all touched files.**

## Critical conventions

- **Design-system imports:** Consumers - `@gild-ui/react-markdown` included - import UI primitives and the styling system from `@gild-ui/react` (`@gild-ui/react/X` for a component, the root for `styled`, `css`, `ThemeProvider`, `useTheme`, ...), the theme (`baseTheme`, `createTheme`, `defineThemes`, the `Theme` type) from `@gild-ui/core/theme`, hooks from `@gild-ui/hooks/X`, and the style-prop functions from `@soroush.tech/styled-system`. Markdown is `@gild-ui/react-markdown/X`. No package re-exports another. That rule is between our own packages: the engine pieces an app needs (`StyleSheet`, `setNonceSource`, `styleServer`, `getStyleCache`, `themeAttributes`; the theme cookies' `themeCookie` at `/cookie` and `withThemeCookies` at the server-only `/server`) are re-exported from `@gild-ui/react` (and `@gild-ui/vue`), the Next.js registry (`StyleRegistry`) from `@gild-ui/next`, the Nuxt module (`modules: ['@gild-ui/nuxt']`, its options under `gild`) and `themeCookie` from `@gild-ui/nuxt` (`/cookie`), motion (`animation`, `transition`, `keyframes`, the easings, the hooks) from `@gild-ui/<platform>/motion` (`react`, `vue`, `react-native`, `react-hybrid`), the build-time compiler (`gild()`; `/runtime` for `compiled`, `leaveOut`) from `@gild-ui/vite-react` and `@gild-ui/vite-vue`, and apps never import `@umber-style/*`, `@umber-style/motion` included.
- **Theme tokens:** The design-system ships the base theme, three hex-inlined theme files of `@gild-ui/core` (`baseTheme.ts`, the structure with no color, and `lightTheme.ts` and `darkTheme.ts`, its neutral colors) - the **only** place hex values are allowed in the packages - for their tests, stories, and npm consumers. Everything else styles through theme tokens; consumers build brand themes with `createTheme(lightTheme, ...)` or `createTheme(darkTheme, ...)`, or set every color with `createTheme(baseTheme, ...)`.
- **SSR guard:** Never import browser-only APIs at module top level - guard with `typeof window !== 'undefined'` or move into effects. These packages are consumed by SSR apps.
- **Styled-system:** Use `Flex`, `View`, `Typography` over raw `div`/`p` for layout, from `@gild-ui/react`.
- **Motion:** every animation and every value that changes after the first render goes through `@umber-style/motion` (`keyframes` + `animation()`, `transition()`) and one CSS variable from `useStyleValue` - never a new `style` value or a style function reading a moving prop, which adds a CSS rule per value. An app takes these names from `@gild-ui/<platform>/motion` and animates `transform` and `opacity` only. How, per package, and the test that guards it: the `motion` skill.
- **Test placement:** Co-located next to source. Unit → `*.test.ts(x)` (vitest). Integration → `*.spec.ts(x)` (vitest). Real-browser tier → `*.browser.test.ts(x)` (vitest + Chromium, only for what jsdom can't run).
- **Lint:** `pnpm lint` runs `oxlint --deny-warnings` - any warning fails. Formatting is not
  linted; `oxfmt` owns it, via `pnpm format` and the `format:check` gate in CI.
- **Packages:** Everything under `packages/` is a scoped workspace package: the Gild UI family is `@gild-ui/*`, the MCP server is `@gild-ui/mcp`, the command line is `@gild-ui/cli`, and `@soroush.tech/ui-spec` and `@soroush.tech/eslint-config` keep their names - see `packages/packages.md`. Code the platform packages share that has nothing to do with a framework (the theme types, the engine options, the DOM helpers, each component's own props and styles) is written once in `@gild-ui/shared` (`packages/shared`): published with the family, a dependency of each platform package that uses it, which imports it by name and compiles its types into its own declarations; an app never imports it; and framework-neutral - no `react`, `vue`, `react-native` or binding of the engine in it. The React code `@gild-ui/react`, `@gild-ui/react-native` and `@gild-ui/react-hybrid` share (the props of the components, `styled`, `useDefaultProps`, the contexts, the logic hooks, `Typography`, `View`, `Flex`, ...) is `@gild-ui/react-core` (`packages/react-core`): published the same way, a dependency of the three, imported by name, its types compiled into their declarations; `@gild-ui/react`'s entries re-export what they take from it, an app never imports it, and no package imports `packages/react/src` but `@gild-ui/react` itself. `packages/packages.md` is the **standard** for packages - read it first, and follow it when creating or changing any package (structure, exports, publishing, registration chores). Every package must have **100% test coverage**, and any publishable (non-`private`) package must declare a license and ship a `LICENSE` file.
- **Migrations:** A breaking release of the Gild UI family (a new major, or a new minor below 1.0) ships a `migrate` step, `packages/cli/src/migrate/steps/gild-ui-<version>/`, registered and with a fixture, so an app on any earlier version reaches it by running the steps in order; `pnpm check:migrations` enforces it in the hook and CI. The CLI (`@gild-ui/cli`) is in the lockstep set, so the step is released with the family, at its version. How to write one: the `migrations` skill.
- **Issue artifacts:** Any epic, task, RFC, bug report, user story, feature request, or documentation-feedback item you draft - whether as a `docs/` file or for GitHub - must follow the matching template in `.github/ISSUE_TEMPLATE/` (`4.epic.yml`, `6.task.yml`, `3.rfc.yml`, `1.bug_report.yml`, `5.user_story.yml`, `2.feature_request.yml`, `7.documentation_feedback.yml`). Use that template's exact section headings, order, and title prefix (e.g. `[Epic]`, `[Task]`). Read the template before drafting.

## Layer conventions

Read the relevant doc before working in that area:

| Layer                 | Convention doc                                            | What it covers                                                                                                                    |
| --------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Design system         | `packages/react/design-system.md`                         | Styled components, `system()`, `shouldForwardProp`, Storybook argTypes, token rules                                               |
| Markdown package      | `packages/react-markdown/markdown.md`                     | Companion component library - **follows design-system.md verbatim** + packages.md; theme-slot augmentation, lazy mermaid          |
| React Native package  | `packages/react-native/react-native.md`                   | Same API as the React package: shared `*.types.ts` and sources, base elements, `.native.tsx` components, `#overrides`             |
| React hybrid package  | `packages/react-hybrid/react-hybrid.md`                   | One source for the web and a phone: base elements and seams as platform pairs, shared style types, every test on both platforms   |
| Vue package           | `packages/vue/vue.md`                                     | Same API as the React package: shared `*.types.ts`, props derived for Vue, slots, listeners and `v-model`, `#overrides`           |
| React Native markdown | `packages/react-native-markdown/react-native-markdown.md` | The viewers `Preview` and `CodeBlock` of the markdown package as native views and texts: shared parsing, the walker, code colours |
| Vue markdown          | `packages/vue-markdown/vue-markdown.md`                   | The viewers `Preview` and `CodeBlock` of the markdown package in Vue: shared parsing, the walker, the markup test                 |
| Theming/customization | `packages/react/docs/`                                    | `theming.md` (createTheme, defaults, augmentation) · `customization.md` (`theme.components`)                                      |
| Packages              | `packages/packages.md`                                    | Workspace packages: structure, default-export, tsdown + `publishConfig` publishing, 100% coverage, licensing                      |
| Shared code           | `packages/packages.md` (The shared package)               | `@gild-ui/shared`: the framework-neutral theme types, engine options, DOM helpers, props and styles; how a package depends on it  |
| Shared React code     | `packages/packages.md` (The shared React package)         | `@gild-ui/react-core`: the props, `styled`, contexts and hooks the React packages share; its two builds; per-platform types       |
| Docs app              | `apps/docs/docs-app.md`                                   | The gild-ui.soroush.design Vike SSG app: content pipeline, demos, versioned sections, e2e-only pages                              |
| Command line          | `packages/cli/cli.md`                                     | `init`: detect, plan, apply; its safety rules, and how Gild UI's bin runs it                                                      |
| AI surface            | `packages/mcp/mcp.md`                                     | The MCP server, llms.txt, and the Claude Code plugin: what they serve, and the generated files that must not drift                |
| Generative-UI spec    | `packages/ui-spec/ui-spec.md`                             | A2UI v1.0 catalogs, the behavior document, the validators: vendored files that stay unedited, closed finding codes                |

## Quick checklist before pushing

1. `pnpm lint`
2. `pnpm test:coverage` - verify 100% on all touched files
3. `pnpm build`
