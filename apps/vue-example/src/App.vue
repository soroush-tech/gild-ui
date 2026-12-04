<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { Direction, Global } from '@gild-ui/vue'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Modal } from '@gild-ui/vue/Modal'
import { TextInput } from '@gild-ui/vue/TextInput'
import { Typography } from '@gild-ui/vue/Typography'
import { View } from '@gild-ui/vue/View'
import { Preview } from '@gild-ui/vue-markdown/Preview'
import { source } from './sample'
import { themes } from './theme/themes'

// The page's font, text colour and background come from the theme, as in the React apps: text
// inherits them from the body.
const page = (theme: (typeof themes)['light']) => ({
  body: {
    margin: 0,
    fontFamily: theme.fonts.body,
    background: theme.background.primary,
    color: theme.text.initial,
  },
})

const mode = ref<keyof typeof themes>('light')
const theme = computed(() => themes[mode.value])
const nextMode = computed(() => (mode.value === 'light' ? 'dark' : 'light'))

// The direction of the page is the `dir` of <html>: the classes already hold both.
const dir = ref<'ltr' | 'rtl'>('ltr')
watchEffect(() => {
  document.documentElement.dir = dir.value
  document.documentElement.lang = dir.value === 'rtl' ? 'ar' : 'en'
})

const name = ref('')
const loading = ref(false)
const isOpen = ref(false)

const save = () => {
  loading.value = true
  setTimeout(() => (loading.value = false), 1200)
}
</script>

<template>
  <ThemeProvider :theme="theme">
    <Global :styles="page" />
    <View bg="primary" :p="4" minHeight="100vh">
      <Flex :gap="4" maxWidth="720px" margin="0 auto" data-testid="page">
        <Flex flexDirection="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h2" as="h1">Gild UI for Vue</Typography>
          <Flex flexDirection="row" :gap="2">
            <Button
              variant="outlined"
              data-testid="direction"
              @click="dir = dir === 'ltr' ? 'rtl' : 'ltr'"
            >
              {{ dir === 'ltr' ? 'Right to left' : 'Left to right' }}
            </Button>
            <Button variant="outlined" data-testid="switch" @click="mode = nextMode">
              {{ nextMode }} theme
            </Button>
          </Flex>
        </Flex>

        <Typography variant="body1" color="secondary">
          The same components, props and themes as the React package, as Vue components. The theme
          is
          {{ theme.name }}.
        </Typography>

        <View bg="paper" :p="3" borderRadius="md" borderWidth="thin" borderColor="default">
          <Flex :gap="2">
            <Typography variant="h5">Button</Typography>
            <Flex flexDirection="row" :gap="2" flexWrap="wrap">
              <Button>Contained</Button>
              <Button variant="outlined" color="secondary">Outlined</Button>
              <Button variant="text" shape="pill">Text</Button>
              <Button size="sm" shape="rounded">Small</Button>
              <Button disabled>Disabled</Button>
              <Button :loading="loading" data-testid="save" @click="save">
                <template #startIcon>+</template>
                Save
              </Button>
            </Flex>
          </Flex>
        </View>

        <View bg="paper" :p="3" borderRadius="md" borderWidth="thin" borderColor="default">
          <Flex :gap="2">
            <Typography variant="h5">TextInput</Typography>
            <TextInput v-model="name" placeholder="Your name" fullWidth data-testid="name" />
            <TextInput variant="outlined" error placeholder="With an error" fullWidth />
            <TextInput variant="underline" :rows="3" placeholder="Several lines" fullWidth />
            <Typography variant="caption" data-testid="echo"
              >Hello {{ name || 'there' }}</Typography
            >
          </Flex>
        </View>

        <View bg="paper" :p="3" borderRadius="md" borderWidth="thin" borderColor="default">
          <Flex :gap="2">
            <Typography variant="h5">Right to left</Typography>
            <View :ml="4" data-testid="indented">
              <Typography>مرحبا بالعالم، هذا نص عربي</Typography>
            </View>
            <Direction dir="ltr">
              <View :ml="4" data-testid="kept">
                <Typography>Kept left to right</Typography>
              </View>
            </Direction>
          </Flex>
        </View>

        <View bg="paper" :p="3" borderRadius="md" borderWidth="thin" borderColor="default">
          <Preview data-testid="markdown">{{ source }}</Preview>
        </View>

        <View bg="paper" :p="3" borderRadius="md" borderWidth="thin" borderColor="default">
          <Flex :gap="2" alignItems="flex-start">
            <Typography variant="h5">Modal</Typography>
            <Button data-testid="open" @click="isOpen = true">Open the modal</Button>
          </Flex>
        </View>
      </Flex>

      <Modal v-model:isOpen="isOpen">
        <View
          bg="modal"
          :p="4"
          borderRadius="md"
          role="dialog"
          aria-label="Example"
          data-testid="dialog"
        >
          <Flex :gap="2">
            <Typography variant="h4">A modal</Typography>
            <Typography>Escape, or a click on the backdrop, closes it.</Typography>
            <Button data-testid="close" @click="isOpen = false">Close</Button>
          </Flex>
        </View>
      </Modal>
    </View>
  </ThemeProvider>
</template>
