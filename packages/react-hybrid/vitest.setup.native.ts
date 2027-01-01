import { cleanup } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { afterEach, beforeEach, vi } from 'vitest'
import { forgetHosts } from '../react-native/vitest.react-native'
import { configure } from './src/engine'

// The stand-in of `react-native`, with what this package reads and it lacks: the back button, the
// direction of the layout, the screen reader's move to a view and the size of the window
// (`test/phoneSystem.ts`).
vi.mock('react-native', async (importOriginal) => {
  const { withPhoneSystem } = await import('./test/phoneSystem')
  return withPhoneSystem(
    await importOriginal<{ AccessibilityInfo: object; Dimensions: { get: () => object } }>()
  )
})

// Every test starts with the engine configured as an app's setup module does, and no host rendered.
beforeEach(() => {
  resetForTests()
  configure({ serverTheme: darkTheme })
})
afterEach(() => {
  cleanup()
  forgetHosts()
})
