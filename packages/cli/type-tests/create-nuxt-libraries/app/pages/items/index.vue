<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import StatusChip from '../../components/StatusChip.vue'
import { fetchItems } from '../../data/api'
import { items as sampleItems } from '../../data/items'

// The items of the sample data, then from the API, read with a query in the browser.
const { data: items } = useQuery({
  queryKey: ['items'],
  queryFn: fetchItems,
  initialData: sampleItems.map(({ id, title, status }) => ({ id, title, status })),
})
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
