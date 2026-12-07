import readme from 'packages/react-native/README.md?raw'
import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from 'src/common/DocsNav/DocsNav'
import { Layout } from 'src/common/Layout'
import { Readme } from 'src/common/Readme/Readme'
import { githubReadmeLinks } from 'src/common/Readme/utils/githubReadmeLinks'

export default function Page() {
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        Gild UI for React Native
      </Typography>
      <Readme
        source={githubReadmeLinks(readme, 'react-native')}
        section="react-native"
        stripChrome
        stripTitle
      />
    </Layout>
  )
}
