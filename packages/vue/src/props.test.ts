import { declare, flag, given, rootProps } from './props'

describe('declare', () => {
  it('makes a runtime declaration of props from their names', () => {
    expect(declare('a', 'b')).toEqual({ a: null, b: null })
    expect(declare()).toEqual({})
  })
})

describe('flag', () => {
  it('is a boolean that is undefined when it is not given', () => {
    expect(flag).toEqual({ type: Boolean, default: undefined })
  })
})

describe('given', () => {
  it('keeps the props that hold a value', () => {
    expect(given({ a: 1, b: undefined, c: false, d: null, e: '' })).toEqual({
      a: 1,
      c: false,
      d: null,
      e: '',
    })
  })
})

describe('rootProps', () => {
  it('gives the attributes, the declared props that hold a value, and the merged overrides', () => {
    const merged = rootProps(
      { slotProps: { root: { className: 'slot', 'data-a': '1' } }, style: undefined },
      { id: 'x', class: 'own', 'aria-label': 'l' }
    )
    expect(merged).toMatchObject({ id: 'x', 'aria-label': 'l', 'data-a': '1' })
    expect(merged.class).toEqual(['slot', undefined, undefined, 'own'])
  })

  it('leaves out the slotProps and the style as they are', () => {
    expect(Object.keys(rootProps({ slotProps: undefined, style: undefined }, {})).sort()).toEqual([
      'class',
      'style',
    ])
  })
})
