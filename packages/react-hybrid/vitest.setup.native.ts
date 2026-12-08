import { cleanup } from '@testing-library/react'
import { resetForTests } from 'umber-style/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { afterEach, beforeEach } from 'vitest'
import { forgetHosts } from '../react-native/vitest.react-native'
import { configure } from './src/engine'

// Every test starts with the engine configured as an app's setup module does, and no host rendered.
beforeEach(() => {
  resetForTests()
  configure({ serverTheme: darkTheme })
})
afterEach(() => {
  cleanup()
  forgetHosts()
})
