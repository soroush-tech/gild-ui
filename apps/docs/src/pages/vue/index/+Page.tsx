import readme from 'packages/vue/README.md?raw'
import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from 'src/common/DocsNav/DocsNav'
import { Layout } from 'src/common/Layout'
import { Readme } from 'src/common/Readme/Readme'
import { githubReadmeLinks } from 'src/common/Readme/utils/githubReadmeLinks'

export default function Page() {
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        Gild UI for Vue
      </Typography>
      <Readme source={githubReadmeLinks(readme, 'vue')} section="vue" stripChrome stripTitle />
    </Layout>
  )
}
