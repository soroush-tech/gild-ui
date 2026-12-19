import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('mcp'),
  title: 'MCP server',
  description:
    'The MCP server of Gild UI serves every component, its props and the token contract to AI coding tools, at https://mcp.gild-ui.soroush.design or over stdio.',
} satisfies Config
