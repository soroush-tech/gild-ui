import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'
import { call, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { Avatar } from '.'

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const image = { 'data-testid': 'img' }

describe('Avatar', () => {
  it('draws its image with the platform Image, filling a circle of the default size', () => {
    renderThemed(
      <Avatar data-testid="avatar" src="a.png" alt="Ann" slotProps={{ img: image }}>
        AN
      </Avatar>
    )
    expect(hostProps('img')).toMatchObject({ src: 'a.png', alt: 'Ann' })
    expect(painted('img')).toMatchObject({ width: '100%', height: '100%', objectFit: 'cover' })
    const size = points(darkTheme.avatar.md)
    expect(painted('avatar')).toMatchObject({
      flexDirection: 'row',
      overflow: 'hidden',
      alignItems: 'center',
      width: size,
      height: size,
      borderRadius: 9999,
    })
    expect(hostsOf('Text')).toHaveLength(0)
  })

  it('draws its initials in a Text without an image', () => {
    renderThemed(<Avatar data-testid="avatar">AN</Avatar>)
    expect(hostsOf('Image')).toHaveLength(0)
    expect(document.querySelector('[data-host="Text"]')?.textContent).toBe('AN')
  })

  it('draws content that is not text as it is', () => {
    renderThemed(
      <Avatar>
        <Typography data-testid="initials">AN</Typography>
      </Avatar>
    )
    expect(hostsOf('Text')).toHaveLength(1)
    expect(hostProps('initials')).toBeDefined()
  })

  it('falls back to its fallback image, then to its initials', () => {
    renderThemed(
      <Avatar src="a.png" srcSet="a.png 1x" fallback="b.png" slotProps={{ img: image }}>
        AN
      </Avatar>
    )
    expect(hostProps('img')).toMatchObject({ src: 'a.png', srcSet: 'a.png 1x' })
    act(() => call('img', 'onError'))
    expect(hostProps('img')).toMatchObject({ src: 'b.png', srcSet: undefined })
    act(() => call('img', 'onError'))
    expect(document.querySelector('[data-host="Image"]')).toBeNull()
    expect(document.querySelector('[data-host="Text"]')?.textContent).toBe('AN')
  })

  it('starts over when its sources change', () => {
    const { rerender } = renderThemed(<Avatar src="a.png" slotProps={{ img: image }} />)
    act(() => call('img', 'onError'))
    expect(document.querySelector('[data-host="Image"]')).toBeNull()
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Avatar src="c.png" slotProps={{ img: image }} />
      </ThemeProvider>
    )
    expect(hostProps('img')).toMatchObject({ src: 'c.png' })
  })

  it('takes its shape, size and ring, the ring of the theme defaults when it has none', () => {
    renderThemed(
      <>
        <Avatar data-testid="rounded" variant="rounded" size="lg" ring />
        <Avatar data-testid="square" variant="square" ring ringColor="light" ringWidth="thick" />
        <Avatar data-testid="plain" />
      </>
    )
    expect(painted('rounded')).toMatchObject({
      borderRadius: 8,
      width: points(darkTheme.avatar.lg),
      outlineStyle: 'solid',
      outlineOffset: 2,
      outlineColor: darkTheme.border.primary,
      outlineWidth: points(darkTheme.borderWidths.thin),
    })
    expect(painted('square')).toMatchObject({
      borderRadius: 0,
      outlineColor: darkTheme.border.light,
      outlineWidth: points(darkTheme.borderWidths.thick),
    })
    expect(painted('plain')).not.toHaveProperty('outlineStyle')
    expect(painted('plain')).not.toHaveProperty('outlineColor')
  })

  it('takes `style`, `aria-*`, its slotProps and theme.components.Avatar', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, img: { opacity: 0.25 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Avatar: { styleOverrides: { root: { zIndex: 3 }, img: { zIndex: 4 } } } }
    )
    renderThemed(
      <Avatar
        data-testid="avatar"
        src="a.png"
        style={sheet.own}
        aria-label="Ann"
        slotProps={{ img: { ...image, style: sheet.img } }}
      />,
      themes.dark
    )
    expect(hostProps('avatar')).toMatchObject({ 'aria-label': 'Ann' })
    expect(painted('avatar')).toMatchObject({ opacity: 0.5, zIndex: 3 })
    expect(painted('img')).toMatchObject({ opacity: 0.25, zIndex: 4 })
  })
})
