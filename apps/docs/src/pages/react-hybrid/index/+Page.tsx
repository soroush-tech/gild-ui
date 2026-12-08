import readme from 'packages/react-hybrid/README.md?raw'
import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from 'src/common/DocsNav/DocsNav'
import { Layout } from 'src/common/Layout'
import { Readme } from 'src/common/Readme/Readme'
import { githubReadmeLinks } from 'src/common/Readme/utils/githubReadmeLinks'

export default function Page() {
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        Gild UI for React Hybrid
      </Typography>
      <Readme
        source={githubReadmeLinks(readme, 'react-hybrid')}
        section="react-hybrid"
        stripChrome
        stripTitle
      />
    </Layout>
  )
}
