import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { renderThemed } from '../../test/render'
import { useGridTracks, type GridTracks } from '.'

// The tracks of a grid: the items as they are on the web, rows of cells on a phone.
describe('useGridTracks', () => {
  it('gives the web its items as they are, and a phone its rows a row gap apart', () => {
    const items = ['a', 'b', 'c']
    const { Probe, last } = probe(() =>
      useGridTracks({ gridTemplateColumns: '1fr 1fr', gap: 1 }, items)
    )
    renderThemed(<Probe />)
    const tracks = last() as GridTracks
    expect(tracks.rowGap).toBe(platform.select({ web: undefined, native: 8 }))
    expect(Array.isArray(tracks.content) && tracks.content.length).toBe(
      platform.select({ web: 3, native: 2 })
    )
  })
})
