// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import { styled } from '@gild-ui/react-core/style/styled'

describe('configure after the engine was used', () => {
  beforeAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('does nothing with the same options, so every entry of the app may call it', () => {
    renderToString(createElement(styled('div')({ color: 'red' })))
    expect(() => configure({ serverTheme: darkTheme })).not.toThrow()
  })

  it('throws with other options, as the engine was already used', () => {
    expect(() => configure({ serverTheme: createTheme(darkTheme, { name: 'other' }) })).toThrow(
      'configure was already called.'
    )
  })
})
