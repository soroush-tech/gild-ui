// The engine is configured first, once for the whole program, before any module below runs:
// importing the setup module configures it. What a component reads with no provider above it is the
// theme the app starts in.
import './theme/setup'
import { createApp } from 'vue'
import App from './App.vue'
// @if msw
import { startMocks } from './mocks/start'
// @endif
import { router } from './router'
import { installPlugins } from './theme/plugins'

// @if msw
// The mock API starts first, so it answers the app's first request.
await startMocks()

// @endif
// The app, with its plugins and the router, which shows the page the URL names.
installPlugins(createApp(App)).use(router).mount('#app')
