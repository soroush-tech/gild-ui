import { haveSourcesChanged } from './sources'

describe('haveSourcesChanged', () => {
  const sources = { src: 'a.png', srcSet: 'a.png 1x', fallback: 'b.png' }

  it('is false for the same sources', () => {
    expect(haveSourcesChanged(sources, { ...sources })).toBe(false)
  })

  it.each(['src', 'srcSet', 'fallback'] as const)('is true when %s changes', (key) => {
    expect(haveSourcesChanged(sources, { ...sources, [key]: 'c.png' })).toBe(true)
  })
})
