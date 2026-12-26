import readme from 'packages/react-hybrid/README.md?raw'
import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from '#src/common/DocsNav/DocsNav'
import { Layout } from '#src/common/Layout'
import { Readme } from '#src/common/Readme/Readme'

export default function Page() {
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        Gild UI for React Hybrid
      </Typography>
      <Readme source={readme} file="packages/react-hybrid/README.md" stripChrome stripTitle />
    </Layout>
  )
}
