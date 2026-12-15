import { act, fireEvent, screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { ThemeProvider } from '../ThemeProvider'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Avatar } from '.'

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

const img = { img: { 'data-testid': 'img' } }

describe('Avatar', () => {
  it('is a row of the theme size, a circle by default, that clips and centres its content', () => {
    renderThemed(<Avatar data-testid="avatar">AN</Avatar>)
    expect(platform.hostName('avatar')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.painted('avatar')).toMatchObject({
      display: 'flex',
      flexDirection: 'row',
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: 40,
      height: 40,
      borderRadius: platform.select<unknown>({ web: '50%', native: 9999 }),
    })
    expect(platform.textOf('avatar')).toBe('AN')
  })

  it('takes the shape and the size of the theme it is given', () => {
    renderThemed(
      <>
        <Avatar data-testid="rounded" variant="rounded" size="lg" />
        <Avatar data-testid="square" variant="square" size="sm" />
      </>
    )
    expect(platform.painted('rounded')).toMatchObject({ borderRadius: 8, width: 48, height: 48 })
    expect(platform.painted('square')).toMatchObject({ borderRadius: 0, width: 32, height: 32 })
  })

  it('draws a ring of the theme with `ring`, and none without', () => {
    renderThemed(
      <>
        <Avatar data-testid="ring" ring ringColor="dark" ringWidth="base" />
        <Avatar data-testid="plain" />
      </>
    )
    expect(platform.painted('ring')).toMatchObject({
      outlineStyle: 'solid',
      outlineOffset: 2,
      outlineWidth: 2,
      outlineColor: String(darkTheme.border.dark).toLowerCase(),
    })
    expect(platform.painted('plain').outlineStyle).toBe(
      platform.select({ web: 'none', native: undefined })
    )
  })

  it('shows its image, then its fallback, then its content', () => {
    renderThemed(
      <Avatar
        data-testid="avatar"
        src="/a.png"
        srcSet="/a-2x.png 2x"
        fallback="/f.png"
        alt="Ann"
        slotProps={img}
      >
        AN
      </Avatar>
    )
    expect(platform.hostName('img')).toBe(platform.select({ web: 'img', native: 'Image' }))
    expect(sourceOf('img')).toBe('/a.png')
    expect(platform.hostProps('img').alt).toBe('Ann')
    expect(platform.painted('img')).toMatchObject({
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    })
    fail('img')
    expect(sourceOf('img')).toBe('/f.png')
    fail('img')
    expect(platform.textOf('avatar')).toBe('AN')
  })

  it('shows its content after a lone fallback fails, and starts over with new sources', () => {
    const { rerender } = renderThemed(
      <Avatar data-testid="avatar" fallback="/f.png" slotProps={img}>
        AN
      </Avatar>
    )
    expect(sourceOf('img')).toBe('/f.png')
    fail('img')
    expect(platform.textOf('avatar')).toBe('AN')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Avatar data-testid="avatar" src="/b.png" slotProps={img}>
          AN
        </Avatar>
      </ThemeProvider>
    )
    expect(sourceOf('img')).toBe('/b.png')
  })

  it('takes the defaults of the theme', () => {
    const theme = {
      ...darkTheme,
      defaults: { avatarVariant: 'square' as const, avatarSize: 'xl' as const },
    }
    renderThemed(<Avatar data-testid="avatar" />, theme)
    expect(platform.painted('avatar')).toMatchObject({ borderRadius: 0, width: 56 })
  })

  it('keeps its own props from the element, and takes the style props and a style', () => {
    renderThemed(<Avatar data-testid="avatar" m={1} bg="paper" style={faint} />)
    expect(platform.painted('avatar')).toMatchObject({
      margin: 8,
      opacity: 0.5,
      backgroundColor: darkTheme.background.paper.toLowerCase(),
      width: 40,
    })
    for (const name of ['variant', 'size', 'ring', 'ringColor'])
      expect(platform.hostProps('avatar')).not.toHaveProperty(name)
  })

  it('takes the looks of `theme.components.Avatar` on its root and its image', () => {
    const theme = {
      ...darkTheme,
      components: {
        Avatar: { styleOverrides: { root: { opacity: 0.4 }, img: { opacity: 0.3 } } },
      },
    }
    renderThemed(<Avatar data-testid="avatar" src="/a.png" slotProps={img} />, theme)
    expect(platform.painted('avatar')).toMatchObject({ opacity: 0.4 })
    expect(platform.painted('img')).toMatchObject({ opacity: 0.3 })
  })
})
