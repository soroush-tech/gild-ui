<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import RouterLink from '../components/RouterLink.vue'
</script>

<!-- Shown for a path with no page, and for an item that does not exist. -->
<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">Page not found</Typography>
    <Typography color="secondary">This page does not exist, or it could not be shown.</Typography>
    <RouterLink to="/">Back home</RouterLink>
  </Flex>
</template>
