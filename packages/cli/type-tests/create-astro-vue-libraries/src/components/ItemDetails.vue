<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import type { Item } from '../data/items'
import Providers from '../theme/Providers.vue'
import StatusChip from './StatusChip.vue'

// The item its page reads.
defineProps<{ readonly item: Item }>()
</script>

<template>
  <Providers>
    <Flex :px="3" :py="4" :gap="2" alignItems="flex-start">
      <Typography variant="h2">{{ item.title }}</Typography>
      <StatusChip :status="item.status" />
      <Typography color="secondary">{{ item.summary }}</Typography>
      <Link href="/items">All items</Link>
    </Flex>
  </Providers>
</template>
