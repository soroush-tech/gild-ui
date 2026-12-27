<script setup lang="ts">
import { Tab, Tabs } from '@gild-ui/vue/Tabs'
</script>

<template>
  <Tabs aria-label="Files" default-value="index">
    <!-- <Tab><template #secondaryAction /></Tab> in a comment is no place -->
    <Tab value="index" label="index.ts">
      <template #secondaryAction>
        <button type="button">More</button>
      </template>
    </Tab>
    <tab value="readme" label="README.md">
      <template v-slot:secondary-action>
        <span>*</span>
      </template>
    </tab>
  </Tabs>
</template>
