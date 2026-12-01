// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import { styled } from './styled'

describe('configure after the engine was used', () => {
  beforeAll(() => {
    resetForTests()
    configure({ serverTheme: baseTheme })
  })

  it('does nothing with the same options, so every entry of the app may call it', () => {
    renderToString(styled('div')({ color: 'red' })({}))
    expect(() => configure({ serverTheme: baseTheme })).not.toThrow()
  })

  it('throws with other options, as the engine was already used', () => {
    expect(() => configure({ serverTheme: createTheme(baseTheme, { name: 'other' }) })).toThrow(
      'configure was already called.'
    )
  })
})
