import { act, render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, hostProps, painted } from '../../vitest.react-native'
import { Image } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

describe('Image', () => {
  it('is the platform image of its source, its candidates and its text', () => {
    renderThemed(<Image data-testid="image" src="a.png" srcSet="a.png 1x" alt="A" />)
    expect(document.querySelector('[data-host="Image"]')).not.toBeNull()
    expect(hostProps('image')).toMatchObject({
      source: { uri: 'a.png' },
      srcSet: 'a.png 1x',
      alt: 'A',
    })
  })

  it('tries the source alone, then the fallback, then says it failed, once', () => {
    const onError = vi.fn()
    renderThemed(
      <Image data-testid="image" src="a.png" srcSet="a.png 1x" fallback="f.png" onError={onError} />
    )
    act(() => call('image', 'onError'))
    expect(hostProps('image')).toMatchObject({ source: { uri: 'a.png' }, srcSet: undefined })
    act(() => call('image', 'onError'))
    expect(hostProps('image').source).toEqual({ uri: 'f.png' })
    expect(onError).not.toHaveBeenCalled()
    act(() => call('image', 'onError'))
    act(() => call('image', 'onError'))
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('shows the fallback with no source, and nothing with neither', () => {
    const { rerender } = renderThemed(<Image data-testid="image" fallback="f.png" />)
    expect(hostProps('image').source).toEqual({ uri: 'f.png' })
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Image data-testid="image" />
      </ThemeProvider>
    )
    expect(hostProps('image').source).toBeUndefined()
  })

  it('starts again from its own source when the source changes', () => {
    const { rerender } = renderThemed(<Image data-testid="image" src="a.png" fallback="f.png" />)
    act(() => call('image', 'onError'))
    expect(hostProps('image').source).toEqual({ uri: 'f.png' })
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Image data-testid="image" src="b.png" fallback="f.png" />
      </ThemeProvider>
    )
    expect(hostProps('image').source).toEqual({ uri: 'b.png' })
  })

  it('takes its fit, its size and a radius of the theme as real values', () => {
    renderThemed(
      <Image
        data-testid="image"
        src="a.png"
        objectFit="cover"
        borderRadius="md"
        width={100}
        m={1}
      />
    )
    expect(painted('image')).toMatchObject({
      objectFit: 'cover',
      borderRadius: 8,
      width: 100,
      margin: 8,
    })
    expect(hostProps('image')).not.toHaveProperty('fallback')
  })

  it('takes a style', () => {
    renderThemed(<Image data-testid="image" src="a.png" style={sheet.own} />)
    expect(painted('image').opacity).toBe(0.5)
  })
})
