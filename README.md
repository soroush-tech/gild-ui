# design-system

This branch (`design-system-2x`) maintains the `@soroush.tech` packages: their npm releases and the documentation site at docs.soroush.tech are built and deployed from here. New work happens on `main`, under the `@soroush.design` family.

Monorepo for the `@soroush.tech` UI libraries, extracted from [`soroush-tech/core`](https://github.com/soroush-tech/core) with full git history.

## Packages

| Package                                                 | Description                                                                   |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [`@soroush.tech/styled-system`](packages/styled-system) | Style-prop system: responsive style functions, `system()`, theme-aware scales |
| [`@soroush.tech/design-system`](packages/design-system) | Token-driven React component library built on styled-system                   |
| [`@soroush.tech/markdown`](packages/markdown)           | Markdown companion component library for the design system                    |
| [`@soroush.design/cli`](packages/cli)                   | The command line: `init` sets the design system up in an existing React app   |
| [`@soroush.design/mcp`](packages/mcp)                   | MCP server exposing the components, READMEs, and tokens to AI coding tools    |
| [`@soroush.tech/ui-spec`](packages/ui-spec)             | Generative-UI spec on A2UI v1.0: catalogs, a behavior schema, and validators  |
| [`@soroush.tech/hooks`](packages/hooks)                 | Shared React hooks (private, internal)                                        |
| [`@soroush.tech/lab`](packages/lab)                     | Incubator for components heading into the design system (private, internal)   |
| [`@soroush.tech/story-demo`](packages/story-demo)       | Renders CSF3 stories as interactive docs demos (private, internal)            |
| [`@soroush.tech/docs-content`](packages/docs-content)   | Component registry and README parsing shared by the docs app and MCP server   |
| [`@soroush.tech/eslint-config`](packages/eslint-config) | Shared oxlint config and custom lint plugins (private, internal)              |

See [`packages/packages.md`](packages/packages.md) for workspace-package conventions.

## Use it with AI tools

The design system is readable by AI coding tools, from the same sources the docs site
renders - component READMEs, the live token contract, and the guides. Both routes below work
with any coding agent:

```sh
# The house-style and accessibility (WCAG) skills, installed for the agents you use
npx skills add soroush-tech/design-system
```

and the hosted MCP server at `https://mcp.soroush.design/mcp` (no install), added to any MCP
client. In Claude Code that is
`claude mcp add --transport http soroush https://mcp.soroush.design/mcp`.

Claude Code users can install both at once as a plugin, with a UI review agent on top:

```sh
claude plugin marketplace add soroush-tech/design-system
claude plugin install soroush-design-system@soroush-tech
```

`npx -y @soroush.design/mcp` runs the same server locally over stdio, and
[docs.soroush.tech/llms.txt](https://docs.soroush.tech/llms.txt) serves a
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
pnpm storybook     # design-system storybook
```
