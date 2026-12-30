import { cleanup } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { afterEach, beforeEach } from 'vitest'
import { configure } from './src/engine'
import { installMatchMedia } from './test/matchMedia'
import { installResizeObserver } from './test/resizeObserver'

// Every test starts with the engine configured as an app's setup module does, and nothing rendered.
installResizeObserver()
installMatchMedia()
beforeEach(() => {
  resetForTests()
  configure({ serverTheme: darkTheme })
})
afterEach(() => {
  cleanup()
})
