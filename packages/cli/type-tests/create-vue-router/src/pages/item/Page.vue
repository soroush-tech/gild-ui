<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import { items } from '../../data/items'
import NotFound from '../NotFound.vue'
import StatusChip from '../items/StatusChip.vue'

// The id in the URL: the router keeps this page as it moves to another item.
const route = useRoute()
const id = computed(() => String(route.params.id))
// The item, or the not-found page for an id with no item.
const item = computed(() => items.find((candidate) => candidate.id === id.value))
</script>

<template>
  <Flex v-if="item" :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <RouterLink to="/items">All items</RouterLink>
  </Flex>
  <NotFound v-else />
</template>
