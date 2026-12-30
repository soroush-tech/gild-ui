<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Typography } from '@gild-ui/vue/Typography'
import type { Greeting as Reply } from '../../data/api'
import { fetchGreeting } from '../../data/api'

// What the API says, read with fetch, once the page is in the browser.
const data = ref<Reply>()
onMounted(() => {
  fetchGreeting().then(
    (reply) => (data.value = reply),
    () => (data.value = { message: 'The API did not answer.' })
  )
})
</script>

<template>
  <Typography color="secondary">
    {{ data ? data.message : 'Asking the API for a greeting...' }}
  </Typography>
</template>
