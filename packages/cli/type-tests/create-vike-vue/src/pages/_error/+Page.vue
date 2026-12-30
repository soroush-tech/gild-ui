<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<!-- Shown for a page that does not exist, and when a page fails to render. -->
<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">Page not found</Typography>
    <Typography color="secondary">This page does not exist, or it could not be shown.</Typography>
    <Link href="/">Back home</Link>
  </Flex>
</template>
