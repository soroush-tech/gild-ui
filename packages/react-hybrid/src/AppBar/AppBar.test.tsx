import type { ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { BaseText } from '../base'
import { styled } from '../style/styled'
import { AppBar } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

// A text with no size of its own, which takes the bar's.
const Label = styled(BaseText)() as unknown as ComponentType<Record<string, unknown>>

/** The element whose style holds the size of a text: the bar on the web, which its text inherits; the text on a phone. */
const textSizeOf = (bar: string, text: string) =>
  platform.painted(platform.select({ web: bar, native: text })).fontSize

describe('AppBar', () => {
  it('keeps its `size` its own: no width or height of the style props', () => {
    renderThemed(<AppBar data-testid="bar" size="lg" />)
    // The style props' `size` would read it as a width and a height of `theme.sizes`.
    const { width, height } = platform.painted('bar')
    expect([width, height].filter((length) => typeof length === 'object')).toEqual([])
  })

  it('is a header across the width, above the page, with the padding of its size', () => {
    renderThemed(
      <AppBar data-testid="bar">
        <Label data-testid="label">Menu</Label>
      </AppBar>
    )
    expect(platform.hostName('bar')).toBe(platform.select({ web: 'header', native: 'View' }))
    expect(platform.painted('bar')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      width: platform.select<unknown>({ web: '100%', native: '100%' }),
      zIndex: darkTheme.zOrder.appBar,
      paddingTop: 8,
      paddingBottom: 8,
      paddingLeft: 16,
      paddingRight: 16,
    })
    expect(textSizeOf('bar', 'label')).toBe(14)
    expect(platform.textOf('bar')).toBe('Menu')
  })

  it('takes the padding and the text size of the size it is given, and of the theme', () => {
    renderThemed(
      <>
        <AppBar data-testid="large" size="lg">
          <Label data-testid="large-label">Large</Label>
        </AppBar>
        <AppBar data-testid="small" size="sm" />
      </>
    )
    expect(platform.painted('large')).toMatchObject({ paddingTop: 12, paddingLeft: 24 })
    expect(textSizeOf('large', 'large-label')).toBe(14)
    expect(platform.painted('small')).toMatchObject({ paddingTop: 4, paddingLeft: 12 })

    renderThemed(
      <AppBar data-testid="themed">
        <Label data-testid="themed-label">Themed</Label>
      </AppBar>,
      { ...darkTheme, defaults: { size: 'sm' } }
    )
    expect(textSizeOf('themed', 'themed-label')).toBe(12)
  })

  it('takes its background from `color`', () => {
    renderThemed(<AppBar data-testid="bar" color="paper" />)
    expect(platform.painted('bar')).toMatchObject({
      backgroundColor: darkTheme.background.paper.toLowerCase(),
    })
  })

  // jsdom computes no `box-shadow`: the web's shadow is the theme's `shadows[elevation]`.
  it('casts the shadow of its elevation, 4 by default, on a phone the platform shadow', () => {
    renderThemed(
      <>
        <AppBar data-testid="bar" />
        <AppBar data-testid="flat" elevation={0} />
      </>
    )
    expect(platform.painted('bar')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { shadowRadius: 4, elevation: 4 },
      })
    )
    expect(platform.painted('flat')).not.toHaveProperty('elevation')
    expect(platform.hostProps('bar')).not.toHaveProperty('elevation')
  })

  it('is fixed or sticky on the web, and placed against its parent or in the flow on a phone', () => {
    renderThemed(
      <>
        <AppBar data-testid="fixed" position="fixed" top={0} />
        <AppBar data-testid="sticky" position="sticky" />
        <AppBar data-testid="absolute" position="absolute" />
        <AppBar data-testid="static" />
      </>
    )
    expect(platform.painted('fixed')).toMatchObject({
      position: platform.select({ web: 'fixed', native: 'absolute' }),
      top: 0,
    })
    expect(platform.painted('sticky').position).toBe(
      platform.select({ web: 'sticky', native: 'relative' })
    )
    expect(platform.painted('absolute').position).toBe('absolute')
    expect(platform.painted('static').position).toBe(
      platform.select({ web: 'static', native: undefined })
    )
  })

  it('blurs what is behind it on the web, and draws nothing of it on a phone', () => {
    renderThemed(<AppBar data-testid="bar" blur />)
    expect(platform.painted('bar').backdropFilter).toBe(
      platform.select({ web: `blur(${darkTheme.blur})`, native: undefined })
    )
    expect(platform.hostProps('bar')).not.toHaveProperty('blur')
  })

  it('takes the style props of Flex, an explicit zIndex, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: { AppBar: { styleOverrides: { root: { opacity: 0.4 } } } },
    }
    renderThemed(
      <>
        <AppBar data-testid="bar" flexDirection="row" gap={1} zIndex={5} mb={1} style={faint} />
        <AppBar data-testid="themed" />
      </>,
      theme
    )
    expect(platform.painted('bar')).toMatchObject({
      flexDirection: 'row',
      gap: 8,
      zIndex: 5,
      marginBottom: 8,
      opacity: 0.5,
    })
    expect(platform.painted('themed')).toMatchObject({ opacity: 0.4 })
  })
})
