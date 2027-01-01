import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as engine from '@gild-ui/vue/engine'
import App from './App.vue'

export async function renderVue() {
  const html = await renderToString(createSSRApp(App))
  engine.styleCache.sheet.flush()
  return html
}
