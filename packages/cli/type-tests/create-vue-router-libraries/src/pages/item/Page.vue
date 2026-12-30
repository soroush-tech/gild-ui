<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import { fetchItem } from '../../data/api'
import NotFound from '../NotFound.vue'
import StatusChip from '../items/StatusChip.vue'

// The id in the URL: the router keeps this page as it moves to another item.
const route = useRoute()
const id = computed(() => String(route.params.id))
// The item, from the API, read with a query; an id with no item is the not-found page.
const { data: item, isError } = useQuery({
  queryKey: ['items', id],
  queryFn: () => fetchItem(id.value),
})
</script>

<template>
  <NotFound v-if="isError" />
  <Flex v-else-if="item" :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <RouterLink to="/items">All items</RouterLink>
  </Flex>
</template>
