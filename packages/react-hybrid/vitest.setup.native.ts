import { cleanup } from '@testing-library/react'
import { resetForTests } from 'umber-style/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { afterEach, beforeEach, vi } from 'vitest'
import { forgetHosts } from '../react-native/vitest.react-native'
import { configure } from './src/engine'

// The stand-in of `react-native`, with what the overlays read and it lacks: the back button, the
// direction of the layout and the screen reader's move to a view (`test/phoneSystem.ts`).
vi.mock('react-native', async (importOriginal) => {
  const { withPhoneSystem } = await import('./test/phoneSystem')
  return withPhoneSystem(await importOriginal<{ AccessibilityInfo: object }>())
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
