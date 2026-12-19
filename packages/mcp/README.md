# @soroush.design/mcp

MCP server for [Gild UI](https://gild-ui.soroush.design). It
gives AI coding tools - Claude Code, Claude, Cursor, or anything else that speaks the
[Model Context Protocol](https://modelcontextprotocol.io) - the component inventory,
every component's README, and the theme token contract, so they write UI that matches
the library instead of guessing at it. It covers every library of Gild UI: `@gild-ui/react`,
`@gild-ui/vue`, `@gild-ui/react-native`, the markdown package of each, and `@gild-ui/react-hybrid`,
the components written once for the web and React Native.

## Use it

The hosted server needs no install. Add its address, `https://mcp.gild-ui.soroush.design/mcp`, to any
MCP client that speaks streamable HTTP. In Claude Code:

```sh
claude mcp add --transport http soroush https://mcp.gild-ui.soroush.design/mcp
```

Or run it locally over stdio - useful offline, or to pin a version:

```sh
npx -y @soroush.design/mcp
```

For a client configured by file:

```jsonc
{
  "mcpServers": {
    "soroush": { "command": "npx", "args": ["-y", "@soroush.design/mcp"] },
  },
}
```

The server pairs with a house-style skill, which tells an agent when and how to use these
tools, and a WCAG 2.2 AA accessibility skill. Both install for any coding agent:

```sh
npx skills add soroush-tech/gild-ui
```

## Tools

| Tool              | Arguments                                                    | Returns                                                                                                     |
| ----------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `list_components` | `package?`                                                   | Every component with its category, summary, and exact subpath import                                        |
| `get_component`   | `name`, `part?` (`all`/`intro`/`api`/`examples`), `package?` | The component's README - `api` is its props with token values and defaults                                  |
| `get_tokens`      | `scale?`                                                     | The token contract from `darkTheme`: space, palette, radii, typography, ...                                 |
| `list_docs`       | -                                                            | The guide index: installation, usage, theming, setup, layout kit, each package's overview and release notes |
| `get_doc`         | `id`                                                         | One guide or reference in full                                                                              |
| `search_docs`     | `query`                                                      | Best matches across components and guides, with snippets                                                    |

`package` is the package's name without its scope: `react`, `react-markdown`, `vue`,
`vue-markdown`, `react-native`, `react-native-markdown` or `react-hybrid`. A component of Vue, React
Native or React Hybrid has the props of the React one of the same name, and its `api` is the React
component's props reference unless its README has its own. Without `package`, `get_component` serves the React component.

A typical run starts with `list_components`, then `get_component` with `part: "api"`
before writing markup, and `get_tokens` instead of hardcoding a value.

## Programmatic use

```ts
import { createMcpServer } from '@soroush.design/mcp'

const server = createMcpServer()
await server.connect(myTransport)
```

`content`, `findComponent`, `findDoc`, and `search` are exported too, for reading the
bundle without going through MCP.

## How the content stays current

Nothing here is hand-written documentation. At build time the package reads the
component registry and README splitter from the workspace, pulls each component's
`README.md`, and serializes the live `darkTheme` object. The docs site at
gild-ui.soroush.design renders the same sources, so the two cannot drift.

## License

MIT
