<script setup lang="ts">
import Providers from '../theme/Providers.vue'
import Bar from './Bar.vue'
</script>

<!-- The header on every page, a Vue app of its own: the app bar, inside the app's providers. -->
<template>
  <Providers>
    <Bar />
  </Providers>
</template>
