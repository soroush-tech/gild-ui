// @if nuxt
import { defineNuxtPlugin } from 'nuxt/app'
import { startMocks } from '../mocks/start'

// Nuxt runs it in the browser before the app renders: the mock API answers from the first request.
export default defineNuxtPlugin(async () => {
  await startMocks()
})
// @endif
