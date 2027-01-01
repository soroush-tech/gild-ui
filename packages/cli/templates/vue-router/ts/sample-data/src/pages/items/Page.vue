<script setup lang="ts">
// @if tanstack-query
import { useQuery } from '@tanstack/vue-query'
// @endif
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
// @if tanstack-query
import { fetchItems } from '../../data/api'
// @else
import { items } from '../../data/items'
// @endif
import StatusChip from './StatusChip.vue'
// @if tanstack-query

// The items, from the API, read with a query.
const { data: items } = useQuery({ queryKey: ['items'], queryFn: fetchItems })
// @endif
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">Items</Typography>
    <Typography color="secondary">
      <!-- @if tanstack-query -->
      Sample data from src/data/items.ts, which src/data/api.ts answers with.
      <!-- @else -->
      Sample data from src/data/items.ts: make this page read your own data.
      <!-- @endif -->
    </Typography>
    <Flex :gap="1">
      <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
        <RouterLink :to="`/items/${item.id}`">{{ item.title }}</RouterLink>
        <StatusChip :status="item.status" />
      </Flex>
    </Flex>
  </Flex>
</template>
