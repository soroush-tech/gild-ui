<script setup lang="ts">
import { useData } from 'vike-vue/useData'
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import StatusChip from '../StatusChip.vue'
import type { Data } from './+data'

const item = useData<Data>()
</script>

<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <Link href="/items">All items</Link>
  </Flex>
</template>
