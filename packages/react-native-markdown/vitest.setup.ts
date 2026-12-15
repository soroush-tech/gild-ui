import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { configure } from '@gild-ui/react-native/engine'
import { syntaxLight } from './src/CodeBlock'
import { forgetHosts } from './vitest.react-native'

// Each test file starts with the engine configured as an app's setup module does, with the theme a page
// of markdown needs (the base theme and the syntax colours of `CodeBlock`); each test, with no host
// rendered.
configure({ serverTheme: createTheme(darkTheme, { syntax: syntaxLight }) })
afterEach(() => {
  cleanup()
  forgetHosts()
})
