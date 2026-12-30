<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { useData } from 'vike-vue/useData'
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import { fetchItem } from '../../../data/api'
import StatusChip from '../StatusChip.vue'
import type { Data } from './+data'

// The item from +data, then from the API, read with a query in the browser.
const initialItem = useData<Data>()
const { data: item } = useQuery({
  queryKey: ['items', initialItem.id],
  queryFn: () => fetchItem(initialItem.id),
  initialData: initialItem,
})
</script>

<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <Link href="/items">All items</Link>
  </Flex>
</template>
