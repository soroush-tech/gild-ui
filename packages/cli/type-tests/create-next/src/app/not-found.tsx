import { Flex } from '@gild-ui/react/Flex'
import { Typography } from '@gild-ui/react/Typography'
import { RouterLink } from '../components/RouterLink'

/** Shown, with the status 404, for a page that does not exist. */
export default function NotFound() {
  return (
    <Flex gap={2} alignItems="flex-start">
      <Typography variant="h2">Page not found</Typography>
      <Typography color="secondary">This page does not exist.</Typography>
      <RouterLink href="/">Back home</RouterLink>
    </Flex>
  )
}
