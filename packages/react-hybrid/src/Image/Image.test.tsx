import { act, fireEvent, screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { ThemeProvider } from '../ThemeProvider'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Image } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

/** The image of this test id fails to load: an error event on the web, the platform's `onError` on a phone. */
const fail = (testId: string) =>
  platform.select({
    web: () => fireEvent.error(screen.getByTestId(testId)),
    native: () =>
      act(() => {
        ;(platform.hostProps(testId).onError as (event: object) => void)({ nativeEvent: {} })
      }),
  })()

/** The source the image shows: its `src` on the web, its `source` on a phone. */
const sourceOf = (testId: string) =>
  platform.select({
    web: () => platform.hostProps(testId).src,
    native: () => (platform.hostProps(testId).source as { uri?: string } | undefined)?.uri,
  })()

/** The candidates the image tries first: the attribute `srcset` on the web, the prop `srcSet` on a phone. */
const candidatesOf = (testId: string) =>
  platform.hostProps(testId)[platform.select({ web: 'srcset', native: 'srcSet' })]

describe('Image', () => {
  it('is an `img` on the web and the platform image on a phone, with its source and its description', () => {
    renderThemed(<Image data-testid="image" src="/a.png" alt="A photo" />)
    expect(platform.hostName('image')).toBe(platform.select({ web: 'img', native: 'Image' }))
    expect(sourceOf('image')).toBe('/a.png')
    expect(platform.hostProps('image').alt).toBe('A photo')
  })

  it('tries the candidates, then the source alone, then the fallback, and tells `onError` once', () => {
    const onError = vi.fn()
    renderThemed(
      <Image
        data-testid="image"
        src="/a.png"
        srcSet="/a-2x.png 2x"
        fallback="/f.png"
        onError={onError}
      />
    )
    expect(candidatesOf('image')).toBe('/a-2x.png 2x')
    fail('image')
    expect(sourceOf('image')).toBe('/a.png')
    expect(candidatesOf('image')).toBeUndefined()
    fail('image')
    expect(sourceOf('image')).toBe('/f.png')
    expect(onError).not.toHaveBeenCalled()
    fail('image')
    fail('image')
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('starts over with new sources', () => {
    const { rerender } = renderThemed(<Image data-testid="image" src="/a.png" fallback="/f.png" />)
    fail('image')
    expect(sourceOf('image')).toBe('/f.png')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Image data-testid="image" src="/b.png" fallback="/f.png" />
      </ThemeProvider>
    )
    expect(sourceOf('image')).toBe('/b.png')
  })

  it('reads its fit, its radius and its style props against the theme, and takes a style', () => {
    renderThemed(
      <Image
        data-testid="image"
        src="/a.png"
        objectFit="cover"
        borderRadius="md"
        width="120px"
        m={1}
        style={faint}
      />
    )
    expect(platform.painted('image')).toMatchObject({
      objectFit: 'cover',
      borderRadius: 8,
      width: 120,
      margin: 8,
      opacity: 0.5,
    })
  })

  it('gives the web its attributes of an image, which a phone does not take', () => {
    renderThemed(
      <Image data-testid="image" src="/a.png" loading="lazy" fetchPriority="high" alt="" />
    )
    expect(platform.hostProps('image')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { loading: 'lazy', fetchpriority: 'high', alt: '' },
        native: { accessible: false },
      })
    )
    expect(platform.hostProps('image').loading).toBe(
      platform.select({ web: 'lazy', native: undefined })
    )
  })

  it('takes the looks of `theme.components.Image`', () => {
    const theme = {
      ...darkTheme,
      components: { Image: { styleOverrides: { root: { opacity: 0.3 } } } },
    }
    renderThemed(<Image data-testid="image" src="/a.png" />, theme)
    expect(platform.painted('image')).toMatchObject({ opacity: 0.3 })
  })
})
