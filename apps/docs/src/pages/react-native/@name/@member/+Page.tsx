import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from '#src/common/DocsNav/DocsNav'
import { Layout } from '#src/common/Layout'
import { ReactCounterpart } from '#src/common/ReactCounterpart/ReactCounterpart'
import { Readme } from '#src/common/Readme/Readme'
import { platformReadmeFile } from '#src/common/nav'
import { platformReadme } from '#src/mdx/readmeSources'
import { usePageContext } from '#src/hooks/usePageContext'

// A member of a family (`/react-native/Accordion/AccordionSummary/`): its README, under the entry it is
// imported from, as a member of a React family has its page under its family's.
export default function Page() {
  const { name, member } = usePageContext().routeParams
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        {member}
      </Typography>
      <ReactCounterpart section="react-native" name={member} />
      <Readme
        source={platformReadme('react-native', name, member)}
        file={platformReadmeFile('react-native', name, member)}
        stripChrome
      />
    </Layout>
  )
}
