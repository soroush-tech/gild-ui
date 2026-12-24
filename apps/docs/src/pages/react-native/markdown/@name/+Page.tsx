import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from '#src/common/DocsNav/DocsNav'
import { Layout } from '#src/common/Layout'
import { ReactCounterpart } from '#src/common/ReactCounterpart/ReactCounterpart'
import { Readme } from '#src/common/Readme/Readme'
import { platformReadmeFile } from '#src/common/nav'
import { platformReadme } from '#src/mdx/readmeSources'
import { usePageContext } from '#src/hooks/usePageContext'

// The code of @gild-ui/react-native-markdown cannot run on this site: the page is the component's README, and the
// React page of the same component has the live example.
export default function Page() {
  const { name } = usePageContext().routeParams
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        {name}
      </Typography>
      <ReactCounterpart section="react-native-markdown" name={name} />
      <Readme
        source={platformReadme('react-native-markdown', name)}
        file={platformReadmeFile('react-native-markdown', name)}
        stripChrome
      />
    </Layout>
  )
}
