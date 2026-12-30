<script setup lang="ts">
import { RouterLink as Route } from 'vue-router'
import { Link } from '@gild-ui/vue/Link'

defineProps<{ readonly to: string }>()
</script>

<!--
  Gild UI's Link to a page of the app: a click moves to it with no reload, as the router's own
  RouterLink does, and a click that opens a new tab still does.
-->
<template>
  <Route v-slot="{ href, navigate }" :to="to" custom>
    <Link :href="href" @click="navigate">
      <slot />
    </Link>
  </Route>
</template>
