<script setup lang="ts">
import { Chip } from '@gild-ui/vue/Chip'
import type { Item } from '../../data/items'

const COLORS = { todo: 'default', doing: 'primary', done: 'success' } as const

// An item's status, in its palette color.
defineProps<{ readonly status: Item['status'] }>()
</script>

<template>
  <Chip :label="status" size="sm" variant="outlined" :color="COLORS[status]" />
</template>
