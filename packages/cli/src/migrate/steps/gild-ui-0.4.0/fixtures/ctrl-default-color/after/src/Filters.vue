<script setup lang="ts">
import { Checkbox, Radio } from '@gild-ui/vue'
</script>

<template>
  <fieldset>
    <Checkbox label="Open" color="default" />
    <radio label="Closed" :color="'default'" />
    <Checkbox label="Mine" color="secondary" />
  </fieldset>
</template>
