<script setup lang="ts">
import { lightTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '@gild-ui/vue'
import { Button } from '@gild-ui/vue/Button'
</script>

<template>
  <ThemeProvider :theme="lightTheme">
    <Button variant="contained">Save</Button>
  </ThemeProvider>
</template>
