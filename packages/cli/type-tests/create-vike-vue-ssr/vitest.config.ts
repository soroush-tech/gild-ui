import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// The tests mount components in jsdom, with no Vike: a page is a component like any other.
export default defineConfig({
  plugins: [vue()],
  test: { environment: 'jsdom' },
})
