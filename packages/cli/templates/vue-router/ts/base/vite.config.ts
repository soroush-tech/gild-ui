import vue from '@vitejs/plugin-vue'
// @if msw
import { msw } from 'msw/vite'
// @endif
import { defineConfig } from 'vite'

export default defineConfig({
  // @if msw
  plugins: [vue(), msw({ mode: 'worker-only' })],
  // @else
  plugins: [vue()],
  // @endif
})
