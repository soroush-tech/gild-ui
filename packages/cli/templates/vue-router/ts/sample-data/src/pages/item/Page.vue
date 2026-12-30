<script setup lang="ts">
// @if tanstack-query
import { useQuery } from '@tanstack/vue-query'
// @endif
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
// @if tanstack-query
import { fetchItem } from '../../data/api'
// @else
import { items } from '../../data/items'
// @endif
import NotFound from '../NotFound.vue'
import StatusChip from '../items/StatusChip.vue'

// The id in the URL: the router keeps this page as it moves to another item.
const route = useRoute()
const id = computed(() => String(route.params.id))
// @if tanstack-query
// The item, from the API, read with a query; an id with no item is the not-found page.
const { data: item, isError } = useQuery({
  queryKey: ['items', id],
  queryFn: () => fetchItem(id.value),
})
// @else
// The item, or the not-found page for an id with no item.
const item = computed(() => items.find((candidate) => candidate.id === id.value))
// @endif
</script>

<template>
  <!-- @if tanstack-query -->
  <NotFound v-if="isError" />
  <Flex v-else-if="item" :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <RouterLink to="/items">All items</RouterLink>
  </Flex>
  <!-- @else -->
  <Flex v-if="item" :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <RouterLink to="/items">All items</RouterLink>
  </Flex>
  <NotFound v-else />
  <!-- @endif -->
</template>
