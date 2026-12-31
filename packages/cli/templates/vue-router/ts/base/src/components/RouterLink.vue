<script setup lang="ts">
import { RouterLink as Route } from 'vue-router'
import { Link } from '@gild-ui/vue/Link'

// @if ts
defineProps<{ readonly to: string }>()
// @else
defineProps({ to: { type: String, required: true } })
// @endif
</script>

<!--
  Gild UI's Link to a page of the app, rendered as the router's own RouterLink: a click or Enter
  moves to it with no reload, and a click that opens a new tab still does.
-->
<template>
  <Link :as="Route" :to="to">
    <slot />
  </Link>
</template>
