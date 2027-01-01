<script setup lang="ts">
import { NuxtLink } from '#components'
import { Link } from '@gild-ui/vue/Link'

// @if ts
defineProps<{ readonly to: string }>()
// @else
defineProps({ to: { type: String, required: true } })
// @endif
</script>

<!--
  Gild UI's Link to a page of the app, rendered as Nuxt's own NuxtLink: a click or Enter moves to it
  with no reload, and a click that opens a new tab still does.
-->
<template>
  <Link :as="NuxtLink" :to="to">
    <slot />
  </Link>
</template>
