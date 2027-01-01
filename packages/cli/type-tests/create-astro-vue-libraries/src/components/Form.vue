<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { useForm } from 'vee-validate'
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { TextInput } from '@gild-ui/vue/TextInput'
import { Typography } from '@gild-ui/vue/Typography'
import { sendMessage } from '../data/api'
import Providers from '../theme/Providers.vue'

// What the form takes, and what it says when a value will not do.
const { defineField, errors, handleSubmit } = useForm({
  initialValues: { name: '', email: '' },
  validationSchema: {
    name: (value: string) => value.trim() !== '' || 'Your name, please.',
    email: (value: string) =>
      /^[^\s@]+@[^\s@][^\s@.]*\.[^\s@]+$/.test(value) || 'An email address, please.',
  },
})
const [name] = defineField('name')
const [email] = defineField('email')
// Once the values pass, a mutation of TanStack Query sends them.
const { data: answer, mutate } = useMutation({ mutationFn: sendMessage })
const send = handleSubmit((values) => mutate(values))
</script>

<!-- The form, a Vue app of its own inside the app's providers. -->
<template>
  <Providers>
    <Flex :px="3" :py="4" :gap="2" alignItems="flex-start">
      <Typography variant="h2">Form</Typography>
      <Typography color="secondary">
        VeeValidate holds the values, and checks them when the form is sent.
      </Typography>
      <form novalidate @submit="send">
        <Flex :gap="2" alignItems="flex-start">
          <Flex :gap="1">
            <TextInput
              v-model="name"
              name="name"
              placeholder="Name"
              aria-label="Name"
              :error="Boolean(errors.name)"
            />
            <Typography variant="caption" color="error">{{ errors.name }}</Typography>
          </Flex>
          <Flex :gap="1">
            <TextInput
              v-model="email"
              name="email"
              type="email"
              placeholder="Email"
              aria-label="Email"
              :error="Boolean(errors.email)"
            />
            <Typography variant="caption" color="error">{{ errors.email }}</Typography>
          </Flex>
          <Button type="submit">Send</Button>
        </Flex>
      </form>
      <Typography v-if="answer">{{ answer.message }}</Typography>
    </Flex>
  </Providers>
</template>
