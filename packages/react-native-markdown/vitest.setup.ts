import { resetForTests } from '@umber-style/react-native/testing'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { configure } from '@gild-ui/react-native/engine'
import { syntaxLight } from './src/CodeBlock'
import { forgetHosts } from './vitest.react-native'

// Every test starts with the engine configured as an app's setup module does, with the theme a page of
// markdown needs (the base theme and the syntax colours of `CodeBlock`), and no host rendered.
beforeEach(() => {
  resetForTests()
  configure({ serverTheme: createTheme(darkTheme, { syntax: syntaxLight }) })
})
afterEach(() => {
  cleanup()
  forgetHosts()
})
