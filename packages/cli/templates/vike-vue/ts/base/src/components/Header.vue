<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '@gild-ui/vue'
import { AppBar } from '@gild-ui/vue/AppBar'
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import { alpha } from '@gild-ui/core/utils'

const theme = useTheme()
const border = computed(() => `1px solid ${alpha(theme.value.border.primary, 0.2)}`)
</script>

<!--
  The app bar on every page: the app's title, its links, and what the default slot holds at its end.
  It sticks to the top as the page scrolls; on a phone, the links move to a row of their own.
-->
<template>
  <AppBar
    position="sticky"
    :top="0"
    :elevation="0"
    color="appBar"
    blur
    flexDirection="row"
    flexWrap="wrap"
    alignItems="center"
    justifyContent="space-between"
    :gap="2"
    :borderBottom="border"
  >
    <Typography variant="h6" as="span">__TITLE__</Typography>
    <Flex
      as="nav"
      flexDirection="row"
      alignItems="center"
      :gap="3"
      :order="[1, 0]"
      :width="['100%', 'auto']"
    >
      <Link href="/" underline="hover">Home</Link>
      <Link href="/about" underline="hover">About</Link>
      <!-- @if sample-data -->
      <Link href="/items" underline="hover">Items</Link>
      <!-- @endif -->
      <!-- @if vee-validate -->
      <Link href="/form" underline="hover">Form</Link>
      <!-- @endif -->
    </Flex>
    <slot />
  </AppBar>
</template>
