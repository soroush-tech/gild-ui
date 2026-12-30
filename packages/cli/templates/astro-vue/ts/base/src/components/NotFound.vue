<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import Providers from '../theme/Providers.vue'
</script>

<!-- Shown for a page that does not exist. -->
<template>
  <Providers>
    <Flex :px="3" :py="4" :gap="2" alignItems="flex-start">
      <Typography variant="h2">Page not found</Typography>
      <Typography color="secondary">This page does not exist.</Typography>
      <Link href="/">Back home</Link>
    </Flex>
  </Providers>
</template>
