import { createRef } from 'react'
import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, hostsOf, painted } from '../../vitest.react-native'
import { ScrollArea } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('ScrollArea', () => {
  it("is the platform's vertical scroll view with its scrollbar, in a frame that grows", () => {
    renderThemed(
      <ScrollArea data-testid="area">
        <span>Content</span>
      </ScrollArea>
    )
    expect(hostProps('area')).toMatchObject({
      horizontal: false,
      showsVerticalScrollIndicator: true,
      showsHorizontalScrollIndicator: false,
    })
    expect(hostsOf('ScrollView')).toHaveLength(1)
    expect(document.querySelector('[data-host="ScrollView"]')?.textContent).toBe('Content')
    expect(painted('area')).toMatchObject({ flexGrow: 0, flexShrink: 1 })
    const frame = document.querySelector('[data-host="ScrollView"]')?.parentElement
    expect(frame?.getAttribute('data-host')).toBe('View')
  })

  it('scrolls across for `x`, and both ways for `both`', () => {
    renderThemed(
      <>
        <ScrollArea data-testid="across" axes="x">
          Row
        </ScrollArea>
        <ScrollArea data-testid="both" axes="both">
          Table
        </ScrollArea>
      </>
    )
    expect(hostProps('across')).toMatchObject({
      horizontal: true,
      showsHorizontalScrollIndicator: true,
      showsVerticalScrollIndicator: false,
    })
    expect(hostProps('both')).toMatchObject({ horizontal: false })
    const inner = hostsOf('ScrollView').at(-1)
    expect(inner).toMatchObject({ horizontal: true, nestedScrollEnabled: true })
    expect(inner?.children).toBe('Table')
  })

  it('names the scroll view as a region, and accepts a tab index it has no use for', () => {
    renderThemed(
      <>
        <ScrollArea data-testid="named" aria-label="Messages" tabIndex={0}>
          A
        </ScrollArea>
        <ScrollArea data-testid="labelled" aria-labelledby="title">
          B
        </ScrollArea>
      </>
    )
    expect(hostProps('named')).toMatchObject({ role: 'region', 'aria-label': 'Messages' })
    expect(hostProps('named')).not.toHaveProperty('tabIndex')
    expect(hostProps('labelled')).toMatchObject({ role: 'region', 'aria-labelledby': 'title' })
  })

  it('hands the scroll view to `viewportRef`', () => {
    const ref = createRef<HTMLDivElement>()
    renderThemed(
      <ScrollArea data-testid="area" viewportRef={ref}>
        A
      </ScrollArea>
    )
    expect(hostProps('area').ref).toBe(ref)
  })

  it('gives the frame its size, space and style, and takes the axes of the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, view: { padding: 4 } })
    const themes = defineThemes(
      { light: darkTheme },
      { ScrollArea: { defaultProps: { axes: 'x' }, styleOverrides: { root: { borderWidth: 1 } } } }
    )
    renderThemed(
      <ScrollArea
        data-testid="area"
        maxHeight={200}
        m={1}
        style={sheet.own}
        className="mine"
        slotProps={{
          root: { 'data-testid': 'frame' },
          viewport: { style: sheet.view },
          track: { className: 'track' },
          thumb: { className: 'thumb' },
        }}
      >
        A
      </ScrollArea>,
      themes.light
    )
    expect(painted('frame')).toMatchObject({
      maxHeight: 200,
      margin: 8,
      opacity: 0.5,
      borderWidth: 1,
      flexGrow: 1,
    })
    expect(painted('area')).toMatchObject({ padding: 4 })
    expect(hostProps('area')).toMatchObject({ horizontal: true })
  })
})
