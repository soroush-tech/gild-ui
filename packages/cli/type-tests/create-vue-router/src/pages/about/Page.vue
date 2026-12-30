<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <Flex :gap="2">
    <Typography variant="h2">About</Typography>
    <Typography color="secondary">
      A second page: the browser renders it, and the app moves to it without a reload.
    </Typography>
  </Flex>
</template>
