import { describe, it, expect } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { content } from './content'
import {
  createMcpServer,
  renderComponent,
  renderDocIndex,
  renderInventory,
  renderTokens,
  renderVersions,
} from './server'
import type { ComponentRecord, ContentBundle } from './types'

const connect = async (bundle?: ContentBundle): Promise<Client> => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test', version: '0.0.0' })
  await Promise.all([
    createMcpServer(bundle).connect(serverTransport),
    client.connect(clientTransport),
  ])
  return client
}

const textOf = (result: unknown): string =>
  (result as { content: Array<{ type: string; text: string }> }).content
    .map((part) => part.text)
    .join('\n')

const call = async (client: Client, name: string, args: Record<string, unknown> = {}) =>
  textOf(await client.callTool({ name, arguments: args }))

describe('MCP protocol surface', () => {
  it('names itself gild-ui, at the version of @gild-ui/mcp', async () => {
    const client = await connect()
    expect(client.getServerVersion()).toEqual({ name: 'gild-ui', version: content.serverVersion })
  })

  it('advertises every tool', async () => {
    const client = await connect()
    const names = (await client.listTools()).tools.map((tool) => tool.name).sort()
    expect(names).toEqual([
      'get_component',
      'get_doc',
      'get_migration',
      'get_tokens',
      'list_components',
      'list_docs',
      'search_docs',
    ])
  })

  it('lists components, and filters to one package', async () => {
    const client = await connect()
    const all = await call(client, 'list_components')
    expect(all).toContain('Button')
    expect(all).toContain('Preview')

    const markdown = await call(client, 'list_components', { package: 'react-markdown' })
    expect(markdown).toContain('Preview')
    expect(markdown).not.toContain('**Button**')

    const vue = await call(client, 'list_components', { package: 'vue' })
    expect(vue).toContain('- **Button** (@gild-ui/vue) - ')
    expect(vue).not.toContain('@gild-ui/react)')
  })

  it('takes every Gild UI package, and refuses a former value', async () => {
    const client = await connect()
    for (const pkg of [
      'react',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
    ]) {
      expect(await call(client, 'list_components', { package: pkg })).toContain(`@gild-ui/${pkg}`)
    }
    expect(await call(client, 'list_components', { package: 'design-system' })).toContain(
      'Input validation error'
    )
  })

  it("serves the component of the package asked for, and React's by default", async () => {
    const client = await connect()
    expect(await call(client, 'get_component', { name: 'Button' })).toContain(
      "import { Button } from '@gild-ui/react/Button'"
    )
    const vue = await call(client, 'get_component', { name: 'Button', package: 'vue', part: 'api' })
    expect(vue).toContain("import { Button } from '@gild-ui/vue/Button'")
    expect(vue).toContain('The props are those of `Button` of `@gild-ui/react`')
  })

  it('serves a component README, sliced by part', async () => {
    const client = await connect()
    const all = await call(client, 'get_component', { name: 'Button' })
    expect(all).toContain("import { Button } from '@gild-ui/react/Button'")

    const api = await call(client, 'get_component', { name: 'button', part: 'api' })
    expect(api).toContain('variant')
    expect(api).not.toContain('## Examples')
  })

  it('reports unknown components and docs with the valid options', async () => {
    const client = await connect()
    expect(await call(client, 'get_component', { name: 'Nope' })).toContain('Unknown component')
    const onPhone = await call(client, 'get_component', {
      name: 'NativeSelect',
      package: 'react-native',
    })
    expect(onPhone).toContain(
      'Unknown component "NativeSelect" in package "react-native". Available: '
    )
    const available = onPhone.split('Available: ')[1]
    expect(available).toContain('Button')
    expect(available).not.toContain('NativeSelect')
    expect(await call(client, 'get_doc', { id: 'nope' })).toContain('Unknown doc')
  })

  it('serves the token contract and a single scale', async () => {
    const client = await connect()
    expect(await call(client, 'get_tokens')).toContain('## space')
    const palette = await call(client, 'get_tokens', { scale: 'palette' })
    expect(palette).toContain('primary.main')
    expect(palette).not.toContain('## space')
  })

  it('lists and serves docs', async () => {
    const client = await connect()
    expect(await call(client, 'list_docs')).toContain('`theming`')
    expect(await call(client, 'get_doc', { id: 'theming' })).toContain('Theming')
  })

  it('searches across components and docs', async () => {
    const client = await connect()
    const hits = await call(client, 'search_docs', { query: 'button variant' })
    expect(hits).toContain('Button')
    expect(hits).toMatch(/\(component, ref `\w+`, package `[\w-]+`\)/)
    const docs = await call(client, 'search_docs', { query: 'theming' })
    expect(docs).toMatch(/\(doc, ref `[\w-]+`\)/)
    expect(await call(client, 'search_docs', { query: 'zzzznomatch' })).toContain('No matches')
  })

  it('finds the guides of migrate, and names get_migration in the doc index', async () => {
    const client = await connect()
    expect(await call(client, 'search_docs', { query: 'migrate' })).toMatch(
      /\*\*Migrate to Gild UI [\d.]+\*\* \(migration, ref `[\d.]+`\)/
    )
    expect(await call(client, 'list_docs')).toContain(
      `Versions with docs: ${content.version} (latest). To move an app from one version to another, \`get_migration\`.`
    )
  })

  it('gives the command and the guide of every step from one version to another', async () => {
    const client = await connect()
    const text = await call(client, 'get_migration', { from: '0.2.0', to: '0.4.0' })
    expect(text).toContain('npx @gild-ui/cli migrate --to 0.4.0')
    expect(text).toContain('1. `gild-ui-0.3.0` - ')
    expect(text).toContain('2. `gild-ui-0.4.0` - ')
    expect(text).toContain('## Migrate to Gild UI 0.4.0')
    expect(await call(client, 'get_migration', { from: '2.x' })).toContain(
      `npx @gild-ui/cli migrate --to ${content.version}`
    )
    expect(await call(client, 'get_migration', { from: '0.4.0', to: '0.3.0' })).toContain(
      'migrate moves an app forward only'
    )
    expect(await call(client, 'get_migration', { from: 'soon' })).toContain('is not a version')
  })
})

describe('versions', () => {
  const button = content.components.find((item) => item.name === 'Button')!
  const theming = content.docs.find((item) => item.id === 'theming')!
  const older: ContentBundle = {
    ...content,
    releases: [
      {
        version: '0.0.9',
        components: [{ ...button, summary: 'The Button of 0.0.9.' }],
        docs: [{ ...theming, body: 'Theming as it was in 0.0.9.' }],
        tokens: [{ name: 'space', tokens: [{ path: '0', value: 0 }] }],
      },
    ],
  }

  it('serves the latest by default, and an earlier release when asked, naming it', async () => {
    const client = await connect(older)
    const latest = await call(client, 'get_doc', { id: 'theming' })
    expect(latest).not.toContain('Docs of Gild UI')
    const earlier = await call(client, 'get_doc', { id: 'theming', version: '0.0' })
    expect(earlier).toBe(
      `Docs of Gild UI 0.0.9; the latest is ${content.version}.\n\n# Theming\n\nTheming as it was in 0.0.9.`
    )
    expect(await call(client, 'get_doc', { id: 'hooks', version: '0.0.9' })).toContain(
      'Unknown doc "hooks". Available: theming.'
    )
  })

  it('takes a version in every tool that reads the docs', async () => {
    const client = await connect(older)
    const version = '0.0.9'
    expect(await call(client, 'list_components', { version })).toContain(
      '- **Button** (@gild-ui/react) - The Button of 0.0.9.'
    )
    expect(await call(client, 'get_component', { name: 'Button', version })).toContain('# Button')
    expect(await call(client, 'get_component', { name: 'Card', version })).toContain(
      'Unknown component "Card". Available: Button.'
    )
    expect(await call(client, 'get_tokens', { version })).toContain('- `theme.space.0`: 0')
    expect(await call(client, 'list_docs', { version })).toContain(
      `Versions with docs: ${content.version} (latest), 0.0.9.`
    )
    expect(await call(client, 'search_docs', { query: 'theming', version })).toContain(
      'ref `theming`'
    )
  })

  it('answers a version it has no docs of with the versions it has', async () => {
    const client = await connect(older)
    expect(await call(client, 'get_tokens', { version: '9.9.9' })).toBe(
      `Unknown version "9.9.9". Available: ${content.version} (latest), 0.0.9.`
    )
  })

  it('lists the versions, the newest first, the latest marked', () => {
    expect(renderVersions(older)).toBe(`${content.version} (latest), 0.0.9`)
  })
})

describe('renderers', () => {
  const component = content.components.find((item) => item.name === 'Button')!

  it('reports an empty package filter with the available packages', () => {
    expect(renderInventory(content, 'nope')).toContain('Available packages')
  })

  it("lists a family's members after it, each marked as part of it", () => {
    const inventory = renderInventory(content, 'react')
    expect(inventory).toContain('- **MenuList** (@gild-ui/react, part of Menu) - ')
    expect(inventory.indexOf('**MenuList**')).toBeGreaterThan(inventory.indexOf('**Menu**'))
  })

  it('falls back to the intro when a README has no such section', () => {
    const sparse: ComponentRecord = { ...component, api: '', examples: '' }
    const rendered = renderComponent(sparse, 'api')
    expect(rendered).toContain('no separate props reference section')
    expect(rendered).toContain(sparse.intro.slice(0, 40))
  })

  it('renders each individual part', () => {
    expect(renderComponent(component, 'intro')).toContain(component.intro.slice(0, 30))
    expect(renderComponent(component, 'examples')).toContain('## Examples')
  })

  it('reports an unknown token scale with the available ones', () => {
    expect(renderTokens(content, 'nope')).toContain('Unknown scale')
  })

  it('renders tokens as full theme paths, with no trailing dot on a scalar scale', () => {
    expect(renderTokens(content, 'space')).toContain('`theme.space.')
    // `blur` is a leaf at the top of the theme, so its flattened path is empty.
    expect(renderTokens(content, 'blur')).toContain('`theme.blur`')
    expect(renderTokens(content, 'blur')).not.toContain('theme.blur.`')
  })

  it('indexes every doc', () => {
    const index = renderDocIndex(content)
    for (const doc of content.docs) expect(index).toContain(`\`${doc.id}\``)
  })
})
