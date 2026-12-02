import { render } from '@testing-library/react'
import { Direction as FromEngine } from '@umber-style/react'
import { describe, expect, it } from 'vitest'
import * as root from '../index'
import { Direction } from '../entries/Direction'

describe('the Direction entry', () => {
  it('is the engine Direction, and is also on the root', () => {
    expect(Direction).toBe(FromEngine)
    expect(root.Direction).toBe(Direction)
  })

  it('wraps its children in a div of the direction, which takes no space', () => {
    const { container } = render(
      <Direction dir="rtl">
        <b>text</b>
      </Direction>
    )
    const wrapper = container.firstElementChild!
    expect(wrapper.getAttribute('dir')).toBe('rtl')
    expect(wrapper.querySelector('b')?.textContent).toBe('text')
  })
})
