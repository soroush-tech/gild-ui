import { toDataSet } from './dataSet'

describe('hybrid/dataSet', () => {
  it('moves each `data-*` attribute into `dataSet`, named as `dataset` names it', () => {
    expect(toDataSet({ role: 'group', 'data-source-line': 12, 'data-id': 'a' })).toEqual({
      role: 'group',
      dataSet: { sourceLine: 12, id: 'a' },
    })
  })

  it('keeps `data-testid`, which a phone names `testID`', () => {
    expect(toDataSet({ 'data-testid': 'box', 'data-x': '1' })).toEqual({
      'data-testid': 'box',
      dataSet: { x: '1' },
    })
  })

  it('writes the attributes over the `dataSet` given', () => {
    expect(toDataSet({ dataSet: { kept: 'k', x: 'old' }, 'data-x': 'new' })).toEqual({
      dataSet: { kept: 'k', x: 'new' },
    })
  })

  it('leaves out an attribute whose value is undefined', () => {
    expect(toDataSet({ 'data-x': undefined, 'data-y': 'y' })).toEqual({ dataSet: { y: 'y' } })
  })

  it('returns the props as they are with no attribute to move', () => {
    const props = { 'data-testid': 'box', dataSet: { x: '1' } }
    expect(toDataSet(props)).toBe(props)
  })
})
