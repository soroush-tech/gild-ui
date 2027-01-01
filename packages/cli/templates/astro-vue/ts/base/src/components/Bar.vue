<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '@gild-ui/vue'
import { AppBar } from '@gild-ui/vue/AppBar'
import { Flex } from '@gild-ui/vue/Flex'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
import { alpha } from '@gild-ui/core/utils'
// @if !ssg
import SchemeSwitch from './SchemeSwitch.vue'
// @endif

const theme = useTheme()
const border = computed(() => `1px solid ${alpha(theme.value.border.primary, 0.2)}`)
</script>

<!--
  The app bar: the app's title, its links and the scheme switch. It sticks to the top as the page
  scrolls; on a phone, the links move to a row of their own.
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
    <!-- @if !ssg -->
    <SchemeSwitch />
    <!-- @endif -->
  </AppBar>
</template>
