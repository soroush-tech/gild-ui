import { imageErrorHandler } from './Image'

const given = { src: 'a.png', srcSet: 'a.png 1x', fallback: 'b.png' }

describe('imageErrorHandler', () => {
  it('moves to the next source, telling nothing while one is left', () => {
    const setPhase = vi.fn()
    const onError = vi.fn()
    imageErrorHandler('initial', given, setPhase, onError)()
    expect(setPhase).toHaveBeenCalledWith('without-srcset')
    expect(onError).not.toHaveBeenCalled()
  })

  it('tells onError once the last source failed', () => {
    const setPhase = vi.fn()
    const onError = vi.fn()
    imageErrorHandler('fallback', given, setPhase, onError)()
    expect(setPhase).toHaveBeenCalledWith('failed')
    expect(onError).toHaveBeenCalledOnce()
    // With no one to tell, it only moves on.
    imageErrorHandler('fallback', given, setPhase)()
    expect(setPhase).toHaveBeenCalledTimes(2)
  })

  it('does nothing once every source failed', () => {
    const setPhase = vi.fn()
    const onError = vi.fn()
    imageErrorHandler('failed', given, setPhase, onError)()
    expect(setPhase).not.toHaveBeenCalled()
    expect(onError).not.toHaveBeenCalled()
  })
})
