import { Typography } from '@gild-ui/react/Typography'
import { DocsNav } from '#src/common/DocsNav/DocsNav'
import { Layout } from '#src/common/Layout'
import { ReleaseNotes } from '#src/common/ReleaseNotes/ReleaseNotes'

export default function Page() {
  return (
    <Layout sidebar={<DocsNav />} hasToc>
      <Typography variant="h1" gutterBottom>
        Releases
      </Typography>
      <ReleaseNotes pkg="cli" />
      <Typography variant="h2" gutterBottom>
        Published as @soroush.design/cli
      </Typography>
      <Typography gutterBottom>
        Up to 0.3.2, the command line was published as @soroush.design/cli, with versions of its
        own. From 0.3.0 of Gild UI on, it is @gild-ui/cli, at the family's version.
      </Typography>
      <ReleaseNotes pkg="cli" isFormer />
    </Layout>
  )
}
