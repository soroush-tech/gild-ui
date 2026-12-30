<script setup lang="ts">
// @if tanstack-query
import { useQuery } from '@tanstack/vue-query'
// @endif
import { useData } from 'vike-vue/useData'
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
// @if tanstack-query
import { fetchItems } from '../../data/api'
// @endif
import type { Data } from './+data'
import StatusChip from './StatusChip.vue'

// @if tanstack-query
// The items from +data, then from the API, read with a query in the browser.
const { data: items } = useQuery({
  queryKey: ['items'],
  queryFn: fetchItems,
  initialData: useData<Data>().items,
})
// @else
const { items } = useData<Data>()
// @endif
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">Items</Typography>
    <Typography color="secondary">
      <!-- @if ssr -->
      Sample data from src/data/items.ts, which this page's +data reads on each request.
      <!-- @else -->
      Sample data from src/data/items.ts, which this page's +data reads at build time.
      <!-- @endif -->
    </Typography>
    <Flex :gap="1">
      <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
        <Link :href="`/items/${item.id}`">{{ item.title }}</Link>
        <StatusChip :status="item.status" />
      </Flex>
    </Flex>
  </Flex>
</template>
