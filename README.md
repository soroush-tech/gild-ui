# Gild UI

Monorepo for the `@soroush.tech` UI libraries, extracted from [`soroush-tech/core`](https://github.com/soroush-tech/core) with full git history.

## Packages

| Package                                                                        | Description                                                                                             |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| [`@soroush.tech/styled-system`](https://github.com/soroush-tech/styled-system) | Style-prop system, in its own repository: responsive style functions, `system()`, theme-aware scales    |
| [`@gild-ui/react`](packages/react)                                             | Gild UI for React: the components, the theme provider and hooks, `styled`                               |
| [`@gild-ui/core`](packages/core)                                               | What the platforms share and that needs no framework: the theme and the catalog                         |
| [`@gild-ui/react-markdown`](packages/react-markdown)                           | Markdown editor and renderer for Gild UI for React, with its own libraries                              |
| [`@gild-ui/react-native`](packages/react-native)                               | Gild UI for React Native: the same components, props and themes on iOS and Android                      |
| [`@gild-ui/react-native-markdown`](packages/react-native-markdown)             | The markdown viewer of Gild UI for React Native: `Preview` and `CodeBlock` as native views and texts    |
| [`@gild-ui/react-hybrid`](packages/react-hybrid)                               | Gild UI written once for the web and React Native: the components and props of `@gild-ui/react`         |
| [`@gild-ui/vue-markdown`](packages/vue-markdown)                               | The markdown viewer of Gild UI for Vue: `Preview` and `CodeBlock`, with the markup of the React package |
| [`@gild-ui/vue`](packages/vue)                                                 | Gild UI for Vue: the same components, props and themes as Vue components                                |
| [`@gild-ui/next`](packages/next)                                               | The style registry of the Next.js App Router, `StyleRegistry`, for an app of `@gild-ui/react`           |
| [`@gild-ui/nuxt`](packages/nuxt)                                               | The Nuxt module of `@gild-ui/vue`: each page styled in its first HTML, with the theme script            |
| [`@gild-ui/vite-react`](packages/vite-react)                                   | The build-time compiler for Vite apps of `@gild-ui/react`: `gild()`, and `compiled()` of `/runtime`     |
| [`@gild-ui/vite-vue`](packages/vite-vue)                                       | The build-time compiler for Vite apps of `@gild-ui/vue`: `gild()`, and `compiled()` of `/runtime`       |
| [`@gild-ui/cli`](packages/cli)                                                 | The command line: `init` sets Gild UI up in an existing React app                                       |
| [`@gild-ui/mcp`](packages/mcp)                                                 | MCP server exposing the components, READMEs, and tokens to AI coding tools                              |
| [`@soroush.tech/ui-spec`](packages/ui-spec)                                    | Generative-UI spec on A2UI v1.0: catalogs, a behavior schema, and validators                            |
| [`@gild-ui/hooks`](packages/hooks)                                             | React hooks that belong to no component and no theme                                                    |
| [`@gild-ui/lab`](packages/lab)                                                 | Incubator for components heading into Gild UI (private, internal)                                       |
| [`@gild-ui/story-demo`](packages/story-demo)                                   | Renders CSF3 stories as interactive docs demos (private, internal)                                      |
| [`@gild-ui/docs-content`](packages/docs-content)                               | Component registry and README parsing shared by the docs app and MCP server                             |
| [`@gild-ui/shared`](packages/shared)                                           | The framework-neutral code of the platform packages, a dependency of each; an app never imports it      |
| [`@gild-ui/react-core`](packages/react-core)                                   | The React code the React packages share, a dependency of each; an app never imports it                  |
| [`@gild-ui/contract`](packages/contract)                                       | The final public shape as export lists and type tests (private, internal)                               |
| [`@soroush.tech/eslint-config`](packages/eslint-config)                        | Shared oxlint config and custom lint plugins (private, internal)                                        |

See [`packages/packages.md`](packages/packages.md) for workspace-package conventions.

## Use it with AI tools

Gild UI is readable by AI coding tools, from the same sources the docs site
renders - component READMEs, the live token contract, and the guides. Both routes below work
with any coding agent:

```sh
# The house-style and accessibility (WCAG) skills, installed for the agents you use
npx skills add soroush-tech/gild-ui
```

and the hosted MCP server at `https://mcp.gild-ui.soroush.design` (no install), added to any MCP
client. In Claude Code that is
`claude mcp add --transport http gild-ui https://mcp.gild-ui.soroush.design`.

Claude Code users can install both at once as a plugin, with a UI review agent on top:

```sh
claude plugin marketplace add soroush-tech/gild-ui
claude plugin install gild-ui@soroush-tech
```

`npx -y @gild-ui/mcp` runs the same server locally over stdio, and
[gild-ui.soroush.design/llms.txt](https://gild-ui.soroush.design/llms.txt) serves a
machine-readable index. See [`packages/mcp/mcp.md`](packages/mcp/mcp.md) for how it is
built and kept in sync.

## Development

```sh
pnpm install
pnpm lint          # oxlint, warnings are errors
pnpm typecheck
pnpm test          # vitest, all packages
pnpm test:coverage # 100% coverage required on all packages
pnpm build         # tsdown
pnpm storybook     # Gild UI storybook
```
