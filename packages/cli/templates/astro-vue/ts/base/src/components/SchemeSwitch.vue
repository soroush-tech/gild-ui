<!-- @if !ssg -->
<script setup lang="ts">
import { computed } from 'vue'
import { Flex } from '@gild-ui/vue/Flex'
import { Icon } from '@gild-ui/vue/Icon'
import { Switch } from '@gild-ui/vue/Switch'
import { Typography } from '@gild-ui/vue/Typography'
import { useSwitchTheme } from '@gild-ui/vue/useSwitchTheme'

// The name is known once the page is in the browser, so the switch shows the default until then.
const [scheme, setTheme] = useSwitchTheme()
const isDark = computed(() => (scheme.value ?? '__SCHEME__') === 'dark')
</script>

<!--
  The switch between the light and the dark theme, on when dark, with the scheme's icon. The browser
  keeps the choice, and the page's head applies it before the first paint.
-->
<template>
  <Flex flexDirection="row" alignItems="center" :gap="2">
    <!-- Hidden on a phone, so the bar fits: the switch keeps its label. -->
    <Typography
      variant="caption"
      letterSpacing="widest"
      color="primary"
      :display="['none', 'block']"
    >
      MODE
    </Typography>
    <Switch
      :checked="isDark"
      variant="inside"
      color="primary"
      size="sm"
      aria-label="Toggle theme"
      @change="setTheme(isDark ? 'light' : 'dark')"
    />
    <Icon :name="isDark ? 'dark_mode' : 'light_mode'" :size="14" color="primary" />
  </Flex>
</template>
<!-- @endif -->
