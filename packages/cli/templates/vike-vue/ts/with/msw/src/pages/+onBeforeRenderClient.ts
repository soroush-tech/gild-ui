import { startMocks } from '../mocks/start'

const mocks = startMocks()

// vike-vue runs this in the browser before it renders a page: the mock API answers from the
// first request. https://vike.dev/onBeforeRenderClient
export async function onBeforeRenderClient() {
  await mocks
}
