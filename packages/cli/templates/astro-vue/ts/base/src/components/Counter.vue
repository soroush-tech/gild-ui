<!-- @if !ssg -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Typography } from '@gild-ui/vue/Typography'

const count = ref(0)
</script>

<!-- A count, held in the component's own state, and the button that adds to it. -->
<template>
  <Flex flexDirection="row" alignItems="center" :gap="2">
    <Button size="sm" variant="outlined" @click="count++">Count</Button>
    <Typography>Count: {{ count }}</Typography>
  </Flex>
</template>
<!-- @endif -->
