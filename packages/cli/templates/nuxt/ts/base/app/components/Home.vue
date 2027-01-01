<script setup lang="ts">
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import Counter from './Counter.vue'
// @if tanstack-query || msw
import Greeting from './Greeting.vue'
// @endif
</script>

<!-- What the home page shows, app/pages/index.vue. -->
<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">__TITLE__</Typography>
    <Typography color="secondary">
      A Nuxt app on Gild UI. Edit app/components/Home.vue, and make the themes your own in
      app/theme/themes.ts.
    </Typography>
    <!-- @if tanstack-query || msw -->
    <Greeting />
    <!-- @endif -->
    <Counter />
    <Flex flexDirection="row" :gap="1">
      <Button href="https://gild-ui.soroush.design">Components</Button>
      <Button href="https://nuxt.com" variant="outlined">Nuxt</Button>
    </Flex>
  </Flex>
</template>
