import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import type { MenuItemProps } from '#src/MenuItem/MenuItem.types'
import { getOptionsFromChildren } from './getOptionsFromChildren'

// A stand-in for `MenuItem`: the function reads only the props of each child.
const MenuItem = (_props: MenuItemProps) => null

describe('getOptionsFromChildren', () => {
  it('maps MenuItem children to value/label/disabled', () => {
    const options = getOptionsFromChildren([
      createElement(MenuItem, { key: 'a', value: 1 }, 'One'),
      createElement(MenuItem, { key: 'b', value: 'two', disabled: true }, 'Two'),
    ])
    expect(options).toEqual([
      { value: 1, label: 'One', disabled: false },
      { value: 'two', label: 'Two', disabled: true },
    ])
  })

  it('skips non-element and value-less children', () => {
    const options = getOptionsFromChildren([
      'plain text',
      null,
      createElement('span', { key: 's' }, 'no value'),
      createElement(MenuItem, { key: 'a', value: 1 }, 'One'),
    ])
    expect(options).toEqual([{ value: 1, label: 'One', disabled: false }])
  })
})
