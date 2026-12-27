import readme from 'packages/mcp/README.md?raw'
import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from '#src/common/DocsNav/DocsNav'
import { Layout } from '#src/common/Layout'
import { Readme } from '#src/common/Readme/Readme'

export default function Page() {
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        MCP server
      </Typography>
      <Readme source={readme} file="packages/mcp/README.md" stripChrome />
    </Layout>
  )
}
