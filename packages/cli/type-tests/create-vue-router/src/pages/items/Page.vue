<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import { items } from '../../data/items'
import StatusChip from './StatusChip.vue'
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">Items</Typography>
    <Typography color="secondary">
      Sample data from src/data/items.ts: make this page read your own data.
    </Typography>
    <Flex :gap="1">
      <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
        <RouterLink :to="`/items/${item.id}`">{{ item.title }}</RouterLink>
        <StatusChip :status="item.status" />
      </Flex>
    </Flex>
  </Flex>
</template>
