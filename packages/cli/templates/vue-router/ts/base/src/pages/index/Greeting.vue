<!-- @if tanstack-query || msw -->
<script setup lang="ts">
// @if tanstack-query
import { useQuery } from '@tanstack/vue-query'
// @else
import { onMounted, ref } from 'vue'
// @endif
import { Typography } from '@gild-ui/vue/Typography'
// @if !tanstack-query
import type { Greeting as Reply } from '../../data/api'
// @endif
import { fetchGreeting } from '../../data/api'

// @if tanstack-query
// What the API says, read with a query of TanStack Query, in the browser.
const { data } = useQuery({ queryKey: ['greeting'], queryFn: fetchGreeting })
// @else
// What the API says, read with fetch, once the page is in the browser.
const data = ref<Reply>()
onMounted(() => {
  fetchGreeting().then(
    (reply) => (data.value = reply),
    () => (data.value = { message: 'The API did not answer.' })
  )
})
// @endif
</script>

<template>
  <Typography color="secondary">
    {{ data ? data.message : 'Asking the API for a greeting...' }}
  </Typography>
</template>
<!-- @endif -->
