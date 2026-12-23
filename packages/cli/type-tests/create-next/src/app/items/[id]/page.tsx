import { Flex } from '@gild-ui/react/Flex'
import { Typography } from '@gild-ui/react/Typography'
import { notFound } from 'next/navigation'
import { RouterLink } from '../../../components/RouterLink'
import { items } from '../../../data/items'
import { StatusChip } from '../StatusChip'

/** The ids the build prerenders a page for: one for each item. */
export function generateStaticParams() {
  return items.map(({ id }) => ({ id }))
}

// An id the build did not prerender has no page: it is the 404 page.
export const dynamicParams = false

/** One item's page, by the id in the URL. */
export default async function Page({ params }: { readonly params: Promise<{ id: string }> }) {
  const { id } = await params
  const item = items.find((candidate) => candidate.id === id)
  if (!item) notFound()
  return (
    <Flex gap={2} alignItems="flex-start">
      <Typography variant="h2">{item.title}</Typography>
      <StatusChip status={item.status} />
      <Typography color="secondary">{item.summary}</Typography>
      <RouterLink href="/items">All items</RouterLink>
    </Flex>
  )
}
