import { Flex } from '@gild-ui/react/Flex'
import { Typography } from '@gild-ui/react/Typography'
import { RouterLink } from '../../components/RouterLink'
import { items } from '../../data/items'
import { StatusChip } from './StatusChip'

/** The list of the sample items, a server component: it reads them as the build prerenders it. */
export default function Page() {
  return (
    <Flex gap={2}>
      <Typography variant="h2">Items</Typography>
      <Typography color="secondary">
        Sample data from src/data/items.ts, which this page reads at build time.
      </Typography>
      <Flex gap={1}>
        {items.map((item) => (
          <Flex key={item.id} flexDirection="row" alignItems="center" gap={2}>
            <RouterLink href={`/items/${item.id}`}>{item.title}</RouterLink>
            <StatusChip status={item.status} />
          </Flex>
        ))}
      </Flex>
    </Flex>
  )
}
