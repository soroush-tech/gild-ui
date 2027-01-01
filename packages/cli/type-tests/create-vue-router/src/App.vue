<script setup lang="ts">
import { RouterView } from 'vue-router'
import { View } from '@gild-ui/vue/View'
import Header from './components/Header.vue'
import SchemeSwitch from './components/SchemeSwitch.vue'
import Providers from './theme/Providers.vue'
</script>

<!--
  The frame every page renders in, inside the app's providers. The switch in the header chooses the
  theme: the browser keeps the choice, and the app shows it as it starts.
-->
<template>
  <Providers>
    <Header>
      <SchemeSwitch />
    </Header>
    <View as="main" :px="3" :py="4">
      <RouterView />
    </View>
  </Providers>
</template>
