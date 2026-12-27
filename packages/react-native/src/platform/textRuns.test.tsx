import { inTextRuns } from './textRuns'

/** A run as a tag of its own, to read what was grouped. */
const wrap = (text: React.ReactNode, key: string) => <b key={key}>{text}</b>

describe('inTextRuns', () => {
  it('groups each run of strings and numbers between elements, and keeps each element', () => {
    const icon = <i key="icon" />
    const parts = inTextRuns(['A ', 'b', 1, icon, 'c', null, false], wrap)
    expect(parts).toHaveLength(3)
    expect(parts[0]).toMatchObject({ key: 'text-0', props: { children: ['A ', 'b', 1] } })
    expect(parts[1]).toMatchObject({ type: 'i' })
    expect(parts[2]).toMatchObject({ key: 'text-2', props: { children: 'c' } })
  })

  it('gives a run of one string as that string, and nothing for no children', () => {
    expect(inTextRuns('alone', wrap)[0]).toMatchObject({ props: { children: 'alone' } })
    expect(inTextRuns(undefined, wrap)).toEqual([])
  })
})
