import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from '#src/common/DocsNav/DocsNav'
import { Layout } from '#src/common/Layout'
import { ReactCounterpart } from '#src/common/ReactCounterpart/ReactCounterpart'
import { Readme } from '#src/common/Readme/Readme'
import { platformReadmeFile } from '#src/common/nav'
import { platformReadme } from '#src/mdx/readmeSources'
import { usePageContext } from '#src/hooks/usePageContext'

// A member of a family (`/vue/Accordion/AccordionSummary/`): its README, under the entry it is
// imported from, as a member of a React family has its page under its family's.
export default function Page() {
  const { name, member } = usePageContext().routeParams
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        {member}
      </Typography>
      <ReactCounterpart section="vue" name={member} />
      <Readme
        source={platformReadme('vue', name, member)}
        file={platformReadmeFile('vue', name, member)}
        stripChrome
      />
    </Layout>
  )
}
