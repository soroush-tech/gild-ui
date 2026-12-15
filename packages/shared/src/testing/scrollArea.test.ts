import { afterEach, describe, it, expect, vi } from 'vitest'
import { sizeScrollArea } from './scrollArea'

afterEach(() => vi.restoreAllMocks())

describe('sizeScrollArea', () => {
  it('sizes every element: its content, its view and its box', () => {
    sizeScrollArea(400, 100)
    const element = document.createElement('div')
    expect([element.scrollHeight, element.scrollWidth]).toEqual([400, 400])
    expect([element.clientHeight, element.clientWidth]).toEqual([100, 100])
    expect(element.getBoundingClientRect()).toEqual({
      top: 0,
      left: 0,
      right: 100,
      height: 100,
      width: 100,
    })
  })
})
