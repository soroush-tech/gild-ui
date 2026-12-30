import { render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { View } from '../View'

// A file of its own: the web's cache is made when `./configure` loads, so the options it gives the engine
// are watched and the module loaded afresh for each case. The engine is made, and sets `hasStyleMemo` on
// the cache it was given, at its first style (a `View` here). A phone has no style cache: it gives the
// engine none, and takes `hasStyleMemo` and ignores it.
const given = vi.hoisted((): { cache?: { setStyleMemo: (hasStyleMemo: boolean) => void } }[] => [])
vi.mock('./styleEngine', async (importOriginal) => {
  const engine = await importOriginal<typeof import('./styleEngine')>()
  return {
    ...engine,
    configureEngine: (options: Parameters<typeof engine.configureEngine>[0]) => {
      given.push(options)
      engine.configureEngine(options)
    },
  }
})

/** What `setStyleMemo` of the cache given to the engine was called with, once `configure` is given `hasStyleMemo`. */
const callsWith = async (hasStyleMemo?: boolean) => {
  vi.resetModules()
  given.length = 0
  const { configure } = await import('./configure')
  resetForTests()
  configure({ serverTheme: darkTheme, hasStyleMemo })
  const caches = given.flatMap(({ cache }) => (cache === undefined ? [] : [cache]))
  const setStyleMemo = caches.map((cache) => vi.spyOn(cache, 'setStyleMemo'))
  render(<View p={1} />)
  return setStyleMemo.flatMap((spy) => spy.mock.calls)
}

describe('hasStyleMemo', () => {
  it("turns the memo of the web's cache off or on, and leaves it on when it is not given", async () => {
    expect(await callsWith(false)).toEqual(platform.select({ web: [[false]], native: [] }))
    expect(await callsWith(true)).toEqual(platform.select({ web: [[true]], native: [] }))
    expect(await callsWith()).toEqual([])
  })
})
