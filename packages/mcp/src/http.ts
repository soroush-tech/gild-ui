import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { content } from './content'
import { createMcpServer, renderVersions, SERVER_NAME } from './server'
import { PACKAGES, type ContentBundle } from './types'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, MCP-Protocol-Version, MCP-Session-Id',
  'Access-Control-Expose-Headers': 'MCP-Session-Id',
}

const withCors = (response: Response): Response => {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(CORS)) headers.set(key, value)
  return new Response(response.body, { status: response.status, headers })
}

/** Where the hosted server answers: its root. `/mcp` answers too, as before. */
export const ENDPOINT = 'https://mcp.gild-ui.soroush.design'

/**
 * The page a browser or `curl` gets at the root: how to connect, the docs, and what the bundle
 * serves - the server's own version first, the family's version with the packages, one a line.
 */
export const renderLanding = (bundle: ContentBundle = content): string =>
  [
    `Gild UI - MCP server (@gild-ui/mcp ${bundle.serverVersion})`,
    '',
    'Connect (Claude Code):',
    `  claude mcp add --transport http ${SERVER_NAME} ${ENDPOINT}`,
    '',
    'Or run it locally over stdio:',
    '  npx -y @gild-ui/mcp',
    '',
    'Docs: https://gild-ui.soroush.design/mcp/',
    '',
    `Serving ${bundle.components.length} components and ${bundle.docs.length} guides of Gild UI ${bundle.version}:`,
    ...PACKAGES.map((pkg) => `  @gild-ui/${pkg}`),
    '',
    `The docs of each version: ${renderVersions(bundle)}.`,
    `And the guides of the ${bundle.migrations.length} steps of migrate, from one version to another: get_migration.`,
    '',
  ].join('\n')

const landing = (): Response =>
  withCors(
    new Response(renderLanding(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  )

// The server offers no stream a client could GET, and keeps no session a client could DELETE: it is
// stateless. The protocol lets such a server answer both with 405.
const notAllowed = (): Response =>
  withCors(new Response(null, { status: 405, headers: { Allow: 'GET, POST, OPTIONS' } }))

/**
 * Handles one MCP request. A fresh server and transport per request keeps the Worker
 * stateless - nothing survives between requests, so a reused isolate cannot leak one
 * caller's session into another's.
 */
export const handleMcp = async (request: Request): Promise<Response> => {
  const transport = new WebStandardStreamableHTTPServerTransport({
    // Stateless: no session ids, no in-memory session table.
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  const server = createMcpServer()
  await server.connect(transport)
  return transport.handleRequest(request)
}

/**
 * Routes a request. The root is the MCP endpoint (POST), and the landing page for a browser or
 * `curl` (any other GET); `/mcp`, the former endpoint, still answers exactly as it did.
 */
export const handleRequest = async (request: Request): Promise<Response> => {
  const { pathname } = new URL(request.url)
  const { method } = request

  if (method === 'OPTIONS') return withCors(new Response(null, { status: 204 }))

  if (pathname === '/mcp') return withCors(await handleMcp(request))

  if (pathname === '/') {
    if (method === 'POST') return withCors(await handleMcp(request))
    const wantsStream = request.headers.get('Accept')?.includes('text/event-stream')
    if ((method === 'GET' || method === 'HEAD') && !wantsStream) return landing()
    return notAllowed()
  }

  if (pathname === '/index.txt') return landing()

  return withCors(new Response('Not found\n', { status: 404 }))
}
