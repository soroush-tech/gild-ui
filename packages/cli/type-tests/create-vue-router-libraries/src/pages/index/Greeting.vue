<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { Typography } from '@gild-ui/vue/Typography'
import { fetchGreeting } from '../../data/api'

// What the API says, read with a query of TanStack Query, in the browser.
const { data } = useQuery({ queryKey: ['greeting'], queryFn: fetchGreeting })
</script>

<template>
  <Typography color="secondary">
    {{ data ? data.message : 'Asking the API for a greeting...' }}
  </Typography>
</template>
