<script setup lang="ts">
// @if tanstack-query
import { useQuery } from '@tanstack/vue-query'
// @endif
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import StatusChip from '../../components/StatusChip.vue'
// @if tanstack-query
import { fetchItems } from '../../data/api'
// @endif
import { items as sampleItems } from '../../data/items'

// @if tanstack-query
// The items of the sample data, then from the API, read with a query in the browser.
const { data: items } = useQuery({
  queryKey: ['items'],
  queryFn: fetchItems,
  initialData: sampleItems.map(({ id, title, status }) => ({ id, title, status })),
})
// @else
// What the list shows of each item, read as the page renders: on the server, then in the browser.
const items = sampleItems.map(({ id, title, status }) => ({ id, title, status }))
// @endif
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">Items</Typography>
    <Typography color="secondary">
      Sample data from app/data/items.ts, which this page reads as the server renders it.
    </Typography>
    <Flex :gap="1">
      <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
        <RouterLink :to="`/items/${item.id}`">{{ item.title }}</RouterLink>
        <StatusChip :status="item.status" />
      </Flex>
    </Flex>
  </Flex>
</template>
