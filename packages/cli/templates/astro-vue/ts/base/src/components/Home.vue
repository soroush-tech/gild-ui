<script setup lang="ts">
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import Providers from '../theme/Providers.vue'
// @if !ssg
import Counter from './Counter.vue'
// @endif
// @if tanstack-query || msw
import Greeting from './Greeting.vue'
// @endif
</script>

<!-- The home page, a Vue app of its own inside the app's providers. -->
<template>
  <Providers>
    <Flex :px="3" :py="4" :gap="2" alignItems="flex-start">
      <Typography variant="h2">__TITLE__</Typography>
      <Typography color="secondary">
        An Astro app on Gild UI, in Vue. Edit src/components/Home.vue, and make the themes your own
        in src/theme/themes.ts.
      </Typography>
      <!-- @if tanstack-query || msw -->
      <Greeting />
      <!-- @endif -->
      <!-- @if !ssg -->
      <Counter />
      <!-- @endif -->
      <Flex flexDirection="row" :gap="1">
        <Button href="https://gild-ui.soroush.design">Components</Button>
        <Button href="https://astro.build" variant="outlined">Astro</Button>
      </Flex>
    </Flex>
  </Providers>
</template>
