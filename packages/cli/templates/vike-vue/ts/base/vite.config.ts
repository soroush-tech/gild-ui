import vue from '@vitejs/plugin-vue'
// @if msw
import { msw } from 'msw/vite'
// @endif
import vike from 'vike/plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  // @if msw
  plugins: [vike(), vue(), msw({ mode: 'worker-only' })],
  // @else
  plugins: [vike(), vue()],
  // @endif
})
