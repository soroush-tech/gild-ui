<script setup lang="ts">
import { Chip } from '@gild-ui/vue/Chip'
// @if ts
import type { Item } from '../../data/items'
// @endif

const COLORS = { todo: 'default', doing: 'primary', done: 'success' } as const

// An item's status, in its palette color.
// @if ts
defineProps<{ readonly status: Item['status'] }>()
// @else
defineProps({ status: { type: String, required: true } })
// @endif
</script>

<template>
  <Chip :label="status" size="sm" variant="outlined" :color="COLORS[status]" />
</template>
