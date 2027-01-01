<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import type { Item } from '../data/items'
import Providers from '../theme/Providers.vue'
import StatusChip from './StatusChip.vue'

// What the list shows of each item, which its page reads.
defineProps<{ readonly items: readonly Pick<Item, 'id' | 'title' | 'status'>[] }>()
</script>

<template>
  <Providers>
    <Flex :px="3" :py="4" :gap="2">
      <Typography variant="h2">Items</Typography>
      <Typography color="secondary">
        Sample data from src/data/items.ts, which this page reads on each request.
      </Typography>
      <Flex :gap="1">
        <Flex v-for="item in items" :key="item.id" flexDirection="row" alignItems="center" :gap="2">
          <Link :href="`/items/${item.id}`">{{ item.title }}</Link>
          <StatusChip :status="item.status" />
        </Flex>
      </Flex>
    </Flex>
  </Providers>
</template>
