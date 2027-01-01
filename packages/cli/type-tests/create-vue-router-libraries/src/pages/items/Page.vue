<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import { fetchItems } from '../../data/api'
import StatusChip from './StatusChip.vue'

// The items, from the API, read with a query.
const { data: items } = useQuery({ queryKey: ['items'], queryFn: fetchItems })
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">Items</Typography>
    <Typography color="secondary">
      Sample data from src/data/items.ts, which src/data/api.ts answers with.
    </Typography>
    <Flex :gap="1">
      <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
        <RouterLink :to="`/items/${item.id}`">{{ item.title }}</RouterLink>
        <StatusChip :status="item.status" />
      </Flex>
    </Flex>
  </Flex>
</template>
