<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import Providers from '../theme/Providers.vue'
</script>

<template>
  <Providers>
    <Flex :px="3" :py="4" :gap="2">
      <Typography variant="h2">About</Typography>
      <Typography color="secondary">
        <!-- @if ssr -->
        A second page: the server renders it, with its styles.
        <!-- @else -->
        A second page: it is HTML with its styles from the build.
        <!-- @endif -->
      </Typography>
    </Flex>
  </Providers>
</template>
