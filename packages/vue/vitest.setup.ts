import { resetForTests } from '@umber-style/vue/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { afterEach, beforeEach } from 'vitest'
import { enableAutoUnmount } from '@vue/test-utils'
import { configure } from './src/engine'

// Every test starts with the engine configured as an app's setup module does. What a test leaves in
// the document goes after its wrappers are unmounted (the hooks after a test run in reverse order).
afterEach(() => {
  if (typeof document !== 'undefined') {
    document.body.replaceChildren()
    document.body.removeAttribute('style')
  }
})
enableAutoUnmount(afterEach)
beforeEach(() => {
  resetForTests()
  configure({ serverTheme: darkTheme })
})
