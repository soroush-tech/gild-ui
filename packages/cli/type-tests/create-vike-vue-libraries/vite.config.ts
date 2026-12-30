import vue from '@vitejs/plugin-vue'
import { msw } from 'msw/vite'
import vike from 'vike/plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vike(), vue(), msw({ mode: 'worker-only' })],
})
