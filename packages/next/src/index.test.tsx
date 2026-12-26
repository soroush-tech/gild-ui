import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { StyleRegistry as engineRegistry } from '@umber-style/next'
import { describe, expect, it } from 'vitest'
import { StyleRegistry } from './index'

describe('@gild-ui/next', () => {
  it('is the registry of the engine', () => {
    expect(StyleRegistry).toBe(engineRegistry)
  })

  it('renders the page it wraps', () => {
    const html = renderToString(
      createElement(StyleRegistry, null, createElement('p', null, 'page'))
    )
    expect(html).toBe('<p>page</p>')
  })
})
