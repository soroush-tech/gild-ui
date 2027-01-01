<script setup lang="ts">
// @if tanstack-query
import { useQuery } from '@tanstack/vue-query'
// @endif
import { createError, useRoute } from 'nuxt/app'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../../components/RouterLink.vue'
import StatusChip from '../../components/StatusChip.vue'
// @if tanstack-query
import { fetchItem } from '../../data/api'
// @endif
import { items } from '../../data/items'

// The item of the id in the URL, or the 404 page for an id with no item.
const id = String(useRoute().params.id)
const found = items.find((item) => item.id === id)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
// @if tanstack-query
// The item of the sample data, then from the API, read with a query in the browser.
const { data: item } = useQuery({
  queryKey: ['items', id],
  queryFn: () => fetchItem(id),
  initialData: found,
})
// @else
const item = found
// @endif
</script>

<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">{{ item.title }}</Typography>
    <StatusChip :status="item.status" />
    <Typography color="secondary">{{ item.summary }}</Typography>
    <RouterLink to="/items">All items</RouterLink>
  </Flex>
</template>
