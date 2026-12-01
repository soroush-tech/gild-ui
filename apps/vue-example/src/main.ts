import { setup } from './theme/setup'
import { createApp } from 'vue'
import App from './App.vue'

// The first thing the entry does, before anything renders.
setup()

createApp(App).mount('#app')
