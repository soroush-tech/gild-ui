import { resetForTests } from '@umber-style/vue/testing'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { syntaxLight } from '@gild-ui/shared/markdown/codeBlockData'
import { afterEach, beforeEach } from 'vitest'
import { enableAutoUnmount } from '@vue/test-utils'
import { configure } from '@gild-ui/vue/engine'

// Every test starts with the engine configured as an app's setup module does, with the theme a page
// of markdown needs: the base theme and the syntax colours of `CodeBlock`. What a test leaves in the
// document goes after its wrappers are unmounted (the hooks after a test run in reverse order).
afterEach(() => {
  document.body.replaceChildren()
})
enableAutoUnmount(afterEach)
beforeEach(() => {
  resetForTests()
  configure({ serverTheme: createTheme(darkTheme, { syntax: syntaxLight }) })
})
