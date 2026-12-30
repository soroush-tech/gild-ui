# @gild-ui/mcp

[![npm version](https://img.shields.io/npm/v/@gild-ui/mcp.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/mcp)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=mcp)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=mcp)
[![license](https://img.shields.io/npm/l/@gild-ui/mcp.svg?cacheSeconds=86400)](./LICENSE)

MCP server for [Gild UI](https://gild-ui.soroush.design). It
gives AI coding tools - Claude Code, Claude, Cursor, or anything else that speaks the
[Model Context Protocol](https://modelcontextprotocol.io) - the component inventory,
every component's README, the theme token contract, the docs of each release, and the guide of
every migration, so they write UI that matches the library instead of guessing at it. It covers every library of Gild UI: `@gild-ui/react`,
`@gild-ui/vue`, `@gild-ui/react-native`, the markdown package of each, and `@gild-ui/react-hybrid`,
the components written once for the web and React Native.

## Connect

The hosted server needs no install. Its address is the root of
`https://mcp.gild-ui.soroush.design`, and it speaks streamable HTTP. Opened in a browser, the same
address shows how to connect and what the server serves, with its version.

### Claude Code

```sh
claude mcp add --transport http gild-ui https://mcp.gild-ui.soroush.design
```

### Any MCP client

Add the address to the client as a remote (HTTP) server. A client configured by file takes:

```jsonc
{
  "mcpServers": {
    "gild-ui": { "type": "http", "url": "https://mcp.gild-ui.soroush.design" },
  },
}
```

The server is stateless: each request is answered on its own, with no session to open or close
and no event stream to listen to.

## Run it locally

The same server runs over stdio, with the same tools and the same content - useful offline, or to
pin a version:

```sh
npx -y @gild-ui/mcp
```

For a client configured by file:

```jsonc
{
  "mcpServers": {
    "gild-ui": { "command": "npx", "args": ["-y", "@gild-ui/mcp"] },
  },
}
```

## Skills

The server pairs with a house-style skill, which tells an agent when and how to use these
tools, and a WCAG 2.2 AA accessibility skill. Both install for any coding agent:

```sh
npx skills add soroush-tech/gild-ui
```

## Tools

| Tool              | Arguments                                                                | Returns                                                                                                     |
| ----------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `list_components` | `package?`, `version?`                                                   | Every component with its category, summary, and exact subpath import                                        |
| `get_component`   | `name`, `part?` (`all`/`intro`/`api`/`examples`), `package?`, `version?` | The component's README - `api` is its props with token values and defaults                                  |
| `get_tokens`      | `scale?`, `version?`                                                     | The token contract from `darkTheme`: space, palette, radii, typography, ...                                 |
| `list_docs`       | `version?`                                                               | The guide index: installation, usage, theming, setup, layout kit, each package's overview and release notes |
| `get_doc`         | `id`, `version?`                                                         | One guide or reference in full                                                                              |
| `search_docs`     | `query`, `version?`                                                      | Best matches across components, guides and the guides of migrate, with snippets                             |
| `get_migration`   | `from`, `to?`                                                            | The command that moves an app from `from` to `to`, and the guide of every step of `migrate` on the way      |

`package` is the package's name without its scope: `react`, `react-markdown`, `vue`,
`vue-markdown`, `react-native`, `react-native-markdown` or `react-hybrid`. A component of Vue, React
Native or React Hybrid has the props of the React one of the same name, and its `api` is the React
component's props reference unless its README has its own. Without `package`, `get_component` serves the React component.

`version` is the version of Gild UI whose docs a tool reads: `0.3.2`, or `0.3` for the newest 0.3
the server has. Without it, a tool reads the latest; with it, the answer opens by naming the version,
and a version the server has no docs of is answered with the versions it has. `list_docs` lists them.

`get_migration` moves an app forward, the way `npx @gild-ui/cli migrate` does: `from` is the version
the app is on (`0.2.1`, `0.3`, or `2.x` for `@soroush.tech/design-system` 2.x), `to` the version to
move to, the latest when omitted. It answers with the command, `npx @gild-ui/cli migrate --to <to>`,
the steps it takes in order, and the guide of each - what it changes in the code and package.json,
and what it leaves to a person. A version before the first step or after the latest, and a `to`
before `from`, are refused with what to give instead.

A typical run starts with `list_components`, then `get_component` with `part: "api"`
before writing markup, and `get_tokens` instead of hardcoding a value.

## Programmatic use

```ts
import { createMcpServer } from '@gild-ui/mcp'

const server = createMcpServer()
await server.connect(myTransport)
```

`content`, `findComponent`, `findDoc`, `findVersion`, `planMigration`, `migrateCommand` and `search`
are exported too, for reading the bundle without going through MCP.

## How the content stays current

Nothing here is hand-written documentation. At build time the package reads the
component registry and README splitter from the workspace, pulls each component's
`README.md` and the README of each step of `migrate`, and serializes the live `darkTheme` object.
The docs site at gild-ui.soroush.design renders the same sources, so the two cannot drift. The docs
of an earlier release are those the package kept when that release was published.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/mcp/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/mcp/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/mcp/release-notes/`.

## License

MIT
