<script setup lang="ts">
import { computed } from 'vue'
// @if ts
import type { NuxtError } from 'nuxt/app'
// @endif
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import { View } from '@gild-ui/vue/View'
import Header from './components/Header.vue'
import Providers from './theme/Providers.vue'

// @if ts
const props = defineProps<{ readonly error: NuxtError }>()
// @else
const props = defineProps({ error: { type: Object, required: true } })
// @endif
// A path with no page, or a page that failed.
const isMissing = computed(() => props.error.statusCode === 404)
const title = computed(() => (isMissing.value ? 'Page not found' : 'Something went wrong'))
</script>

<!--
  Shown in place of the app for a page that does not exist, and when a page fails to render: Nuxt
  renders it alone, so it has the providers and the header of its own.
-->
<template>
  <Providers>
    <Header />
    <View as="main" :px="3" :py="4">
      <Flex :gap="2" alignItems="flex-start">
        <Typography variant="h2">{{ title }}</Typography>
        <Typography color="secondary">
          {{ isMissing ? 'This page does not exist.' : 'This page could not be shown.' }}
        </Typography>
        <Link href="/">Back home</Link>
      </Flex>
    </View>
  </Providers>
</template>
