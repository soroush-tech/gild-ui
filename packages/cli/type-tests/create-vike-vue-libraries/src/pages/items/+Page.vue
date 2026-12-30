<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { useData } from 'vike-vue/useData'
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import { fetchItems } from '../../data/api'
import type { Data } from './+data'
import StatusChip from './StatusChip.vue'

// The items from +data, then from the API, read with a query in the browser.
const { data: items } = useQuery({
  queryKey: ['items'],
  queryFn: fetchItems,
  initialData: useData<Data>().items,
})
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">Items</Typography>
    <Typography color="secondary">
      Sample data from src/data/items.ts, which this page's +data reads at build time.
    </Typography>
    <Flex :gap="1">
      <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
        <Link :href="`/items/${item.id}`">{{ item.title }}</Link>
        <StatusChip :status="item.status" />
      </Flex>
    </Flex>
  </Flex>
</template>
