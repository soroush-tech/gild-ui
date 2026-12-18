import { splitLengths, toSharedLength } from './lengths'

describe('toSharedLength', () => {
  it('keeps a number, a percentage and a rem length, which both platforms draw', () => {
    expect(toSharedLength(12)).toBe(12)
    expect(toSharedLength('50%')).toBe('50%')
    expect(toSharedLength('14rem')).toBe('14rem')
    expect(toSharedLength('0.5rem')).toBe('0.5rem')
  })

  it('reads a pixel length as its number', () => {
    expect(toSharedLength('40px')).toBe(40)
    expect(toSharedLength('-2.5px')).toBe(-2.5)
  })

  it('leaves to the web a length in another unit, or text that is no length', () => {
    for (const text of [
      '10vw',
      '2em',
      'calc(100% - 8px)',
      'auto',
      'rem',
      'px',
      '%',
      ' 4px',
      'abcrem',
    ]) {
      expect(toSharedLength(text)).toBeUndefined()
    }
  })
})

describe('splitLengths', () => {
  it('puts the lengths both platforms draw at the top level and the rest in web, and leaves out a key not given', () => {
    expect(
      splitLengths({ width: '14rem', height: 'calc(100% - 8px)', minWidth: undefined })
    ).toEqual({
      shared: { width: '14rem' },
      web: { height: 'calc(100% - 8px)' },
    })
  })
})
