import { cleanup } from '@testing-library/react'
import { configure } from '@umber-style/react-native'
import { resetForTests } from '@umber-style/react-native/testing'
import { afterEach, beforeEach } from 'vitest'
import { forgetHosts } from '#react-native-stand-in'

// Every test starts with the binding for phones configured, and no host rendered. The tests give
// their theme to a provider: this package registers no theme with the binding for phones.
beforeEach(() => {
  resetForTests()
  configure({})
})
afterEach(() => {
  cleanup()
  forgetHosts()
})
