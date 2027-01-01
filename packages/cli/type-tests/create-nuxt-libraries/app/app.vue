<script setup lang="ts">
import { View } from '@gild-ui/vue/View'
import Header from './components/Header.vue'
import SchemeSwitch from './components/SchemeSwitch.vue'
import Providers from './theme/Providers.vue'
</script>

<!--
  The frame every page renders in, inside the app's providers. The switch in the header chooses the
  theme: the browser keeps the choice, and the page's head applies it before the first paint.
-->
<template>
  <Providers>
    <Header>
      <SchemeSwitch />
    </Header>
    <View as="main" :px="3" :py="4">
      <NuxtPage />
    </View>
  </Providers>
</template>
