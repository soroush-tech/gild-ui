<script setup lang="ts">
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import Counter from './Counter.vue'
import Greeting from './Greeting.vue'
</script>

<template>
  <Flex :gap="2" alignItems="flex-start">
    <Typography variant="h2">My App</Typography>
    <Typography color="secondary">
      A Vue app on Gild UI, with Vue Router. Edit src/pages/index/Page.vue, and make the themes your
      own in src/theme/themes.ts.
    </Typography>
    <Greeting />
    <Counter />
    <Flex flexDirection="row" :gap="1">
      <Button href="https://gild-ui.soroush.design">Components</Button>
      <Button href="https://router.vuejs.org" variant="outlined">Vue Router</Button>
    </Flex>
  </Flex>
</template>
