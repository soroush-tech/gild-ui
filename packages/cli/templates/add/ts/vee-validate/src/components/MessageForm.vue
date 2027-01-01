<script setup lang="ts">
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { TextInput } from '@gild-ui/vue/TextInput'
import { Typography } from '@gild-ui/vue/Typography'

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
const sent = ref<string>()
const send = handleSubmit((values) => {
  sent.value = values.name
})
</script>

<!--
  A form whose values VeeValidate holds and checks when it is sent; once they pass, it says so.
  Render it on a page, then send the values to your API.
-->
<template>
  <Flex :gap="2" alignItems="flex-start">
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
    <Typography v-if="sent">Thanks, {{ sent }}: the form was valid.</Typography>
  </Flex>
</template>
