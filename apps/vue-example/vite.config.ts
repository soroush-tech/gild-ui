import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// One copy of Vue for the app and for the packages it uses.
export default defineConfig({
  plugins: [vue()],
  resolve: { dedupe: ['vue'] },
  build: {
    rolldownOptions: {
      // The sources of the React package that Gild UI for Vue compiles in start with 'use client'.
      onLog(level, log, handler) {
        if (log.code !== 'MODULE_LEVEL_DIRECTIVE') handler(level, log)
      },
    },
  },
})
