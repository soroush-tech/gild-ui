<script setup lang="ts">
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'
import { useCounterStore } from '../../state/counter'

const counter = useCounterStore()
</script>

<!-- The count of the Pinia store in src/state/counter.ts, and the button that adds to it. -->
<template>
  <Flex flexDirection="row" alignItems="center" :gap="2">
    <Button size="sm" variant="outlined" @click="counter.increment()">Count</Button>
    <Typography>Count: {{ counter.count }}</Typography>
  </Flex>
</template>
