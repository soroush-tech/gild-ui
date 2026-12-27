import { describe, it, expect } from 'vitest'
import { content } from './content'
import { PACKAGES } from './types'
import { ENDPOINT, handleRequest, renderLanding } from './http'

const rpc = (body: unknown, init: RequestInit = {}, path = '/'): Request =>
  new Request(`${ENDPOINT}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      ...((init.headers as Record<string, string>) ?? {}),
    },
    body: JSON.stringify(body),
  })

const INITIALIZE = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'test', version: '0.0.0' },
  },
}

const at = (path: string, init: RequestInit = {}): Promise<Response> =>
  handleRequest(new Request(`${ENDPOINT}${path}`, init))

describe('the landing page', () => {
  it('names both versions, how to connect, the docs, and the packages one a line', () => {
    const lines = renderLanding().split('\n')
    expect(lines[0]).toBe(`Gild UI - MCP server (@gild-ui/mcp ${content.serverVersion})`)
    expect(lines).toContain(
      '  claude mcp add --transport http gild-ui https://mcp.gild-ui.soroush.design'
    )
    expect(lines).toContain('  npx -y @gild-ui/mcp')
    expect(lines).toContain('Docs: https://gild-ui.soroush.design/mcp/')
    const serving = lines.indexOf(
      `Serving ${content.components.length} components and ${content.docs.length} guides of Gild UI ${content.version}:`
    )
    expect(serving).toBeGreaterThan(0)
    expect(lines.slice(serving + 1)).toEqual([
      ...PACKAGES.map((pkg) => `  @gild-ui/${pkg}`),
      '',
      `The docs of each version: ${content.version} (latest).`,
      `And the guides of the ${content.migrations.length} steps of migrate, from one version to another: get_migration.`,
      '',
    ])
  })

  it('renders the bundle it is given', () => {
    const text = renderLanding({
      ...content,
      version: '9.8.7',
      serverVersion: '1.2.3',
      components: [],
      docs: [],
      releases: [{ version: '9.7.0', components: [], docs: [], tokens: [] }],
    })
    expect(text).toContain('(@gild-ui/mcp 1.2.3)')
    expect(text).toContain('The docs of each version: 9.8.7 (latest), 9.7.0.')
    expect(text).toContain('Serving 0 components and 0 guides of Gild UI 9.8.7:')
  })
})

describe('routing', () => {
  it('serves the landing page to a GET of the root, and of /index.txt', async () => {
    for (const path of ['/', '/index.txt']) {
      const response = await at(path)
      expect(response.status).toBe(200)
      expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
      expect(await response.text()).toBe(renderLanding())
    }
  })

  it('serves the landing page to a browser and to a HEAD', async () => {
    const browser = await at('/', { headers: { Accept: 'text/html,application/xhtml+xml,*/*' } })
    expect(browser.status).toBe(200)
    expect(await browser.text()).toBe(renderLanding())
    expect((await at('/', { method: 'HEAD' })).status).toBe(200)
  })

  it('answers 405 to a GET of the root for an event stream: the server offers none', async () => {
    const response = await at('/', { headers: { Accept: 'text/event-stream' } })
    expect(response.status).toBe(405)
    expect(response.headers.get('Allow')).toBe('GET, POST, OPTIONS')
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })

  it('answers 405 to a DELETE of the root, and to any other method: it keeps no session', async () => {
    expect((await at('/', { method: 'DELETE' })).status).toBe(405)
    expect((await at('/', { method: 'PUT' })).status).toBe(405)
  })

  it('answers CORS preflight on every path', async () => {
    for (const path of ['/', '/mcp']) {
      const response = await at(path, { method: 'OPTIONS' })
      expect(response.status).toBe(204)
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
      expect(response.headers.get('Access-Control-Allow-Methods')).toBe(
        'GET, POST, DELETE, OPTIONS'
      )
    }
  })

  it('404s an unknown path', async () => {
    const response = await at('/nope')
    expect(response.status).toBe(404)
  })

  it('handles an MCP initialize at the root, as @gild-ui/mcp at its own version', async () => {
    const response = await handleRequest(rpc(INITIALIZE))
    expect(response.status).toBe(200)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    const { result } = (await response.json()) as {
      result: { serverInfo: { name: string; version: string } }
    }
    expect(result.serverInfo).toEqual({ name: 'gild-ui', version: content.serverVersion })
  })

  it('still handles an MCP initialize at /mcp, the former endpoint', async () => {
    const response = await handleRequest(rpc(INITIALIZE, {}, '/mcp'))
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('"name":"gild-ui"')
  })

  it('serves a tools/list over the same transport', async () => {
    // The stateless transport takes each request on a fresh server, so a tools/list
    // needs its own initialize handshake first.
    await handleRequest(rpc(INITIALIZE))
    const response = await handleRequest(
      rpc(
        { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
        { headers: { 'MCP-Protocol-Version': '2025-06-18' } }
      )
    )
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('list_components')
  })
})
