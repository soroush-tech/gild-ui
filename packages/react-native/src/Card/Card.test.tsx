import { render } from '@testing-library/react'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, hostsOf, painted } from '../../vitest.react-native'
import { Card } from '.'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const points = (length: string | number) => Number.parseFloat(String(length))
// The brackets: the views drawn on the corners, apart from the content.
const brackets = () => hostsOf('View').filter((props) => painted(props).position === 'absolute')
const parts = {
  icon: { 'data-testid': 'icon' },
  title: { 'data-testid': 'title' },
  caption: { 'data-testid': 'caption' },
}

describe('Card', () => {
  it('is a Paper column of its content, in the paper variant', () => {
    renderThemed(<Card data-testid="card">content</Card>)
    expect(painted('card')).toMatchObject({
      flexDirection: 'column',
      backgroundColor: darkTheme.background.paper,
      elevation: 1,
    })
    expect(painted('card')).not.toHaveProperty('borderTopLeftRadius')
    expect(document.querySelector('[data-testid="card"]')?.textContent).toBe('content')
    expect(brackets()).toHaveLength(0)
  })

  it('draws its icon, its title as an overline and its caption, before the content', () => {
    renderThemed(
      <Card data-testid="card" icon="add" title="Title" caption="Caption" slotProps={parts}>
        content
      </Card>
    )
    expect(painted('icon')).toMatchObject({ width: 24, height: 24 })
    expect(painted('title')).toMatchObject({
      color: darkTheme.text.primary,
      fontFamily: darkTheme.fonts.mono,
      marginBottom: points(darkTheme.space[1]),
    })
    expect(hostProps('title').children).toBe('Title')
    expect(painted('caption')).toMatchObject({
      color: darkTheme.text.secondary,
      marginBottom: points(darkTheme.space[5]),
    })
    expect(document.querySelector('[data-testid="card"]')?.textContent).toBe('TitleCaptioncontent')
  })

  it('draws a title of its own as it is', () => {
    renderThemed(<Card title={<Card data-testid="own" />} />)
    expect(hostProps('own')).toBeDefined()
  })

  it('takes the props of its icon, title and caption, the slots after them', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, slot: { opacity: 0.25 } })
    renderThemed(
      <Card
        icon="add"
        title="Title"
        caption="Caption"
        iconProps={{ size: 'sm' }}
        titleProps={{ color: 'error', style: sheet.own }}
        captionProps={{ color: 'error' }}
        slotProps={{ ...parts, caption: { 'data-testid': 'caption', style: sheet.slot } }}
      />
    )
    expect(painted('icon')).toMatchObject({ width: 16 })
    expect(painted('title')).toMatchObject({ color: darkTheme.text.error, opacity: 0.5 })
    expect(painted('caption')).toMatchObject({ color: darkTheme.text.error, opacity: 0.25 })
  })

  it('draws the two brackets of a bracketBox on its corners, over the content', () => {
    renderThemed(<Card data-testid="card" variant="bracketBox" />)
    expect(painted('card')).toMatchObject({ borderTopLeftRadius: 0, borderBottomRightRadius: 0 })
    const [start, end] = brackets()
    const side = points(darkTheme.space[1])
    const common = {
      position: 'absolute',
      width: side,
      height: side,
      borderColor: darkTheme.border.primary,
      pointerEvents: 'none',
    }
    expect(painted(start)).toMatchObject({
      ...common,
      top: 0,
      left: 0,
      borderTopWidth: 2,
      borderLeftWidth: 2,
    })
    expect(painted(end)).toMatchObject({
      ...common,
      bottom: 0,
      right: 0,
      borderBottomWidth: 2,
      borderRightWidth: 2,
    })
  })

  it('draws an interactive card as paper: a phone has no hover', () => {
    renderThemed(<Card data-testid="card" variant="interactive" />)
    expect(painted('card')).toMatchObject({ backgroundColor: darkTheme.background.paper })
    expect(brackets()).toHaveLength(0)
  })

  it('takes its variant and the props of its parts from the theme, the instance winning', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Card: {
          defaultProps: {
            variant: 'bracketBox',
            titleProps: { color: 'error', mb: 2 },
            captionProps: { color: 'success' },
            iconProps: { color: 'secondary' },
          },
        },
      }
    )
    renderThemed(
      <Card icon="add" title="Title" caption="Caption" titleProps={{ mb: 3 }} slotProps={parts} />,
      themes.dark
    )
    expect(brackets()).toHaveLength(2)
    expect(painted('title')).toMatchObject({
      color: darkTheme.text.error,
      marginBottom: points(darkTheme.space[3]),
    })
    expect(painted('caption')).toMatchObject({ color: darkTheme.text.success })
    renderThemed(
      <Card variant="paper" />,
      createTheme(darkTheme, { defaults: { cardVariant: 'bracketBox' } })
    )
    expect(brackets()).toHaveLength(2)
    renderThemed(<Card />, createTheme(darkTheme, { defaults: { cardVariant: 'bracketBox' } }))
    expect(brackets()).toHaveLength(4)
  })

  it('takes the props of Paper, its direction, style, slotProps and theme.components.Card', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, slot: { zIndex: 2 } })
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Card: {
          styleOverrides: { root: { zIndex: 3 }, title: { letterSpacing: 1 } },
        },
      }
    )
    renderThemed(
      <Card
        data-testid="card"
        elevation={4}
        flexDirection="row"
        style={sheet.own}
        aria-label="Card"
        title="Title"
        slotProps={{ root: { style: sheet.slot }, title: { 'data-testid': 'title' } }}
      />,
      themes.dark
    )
    expect(hostProps('card')['aria-label']).toBe('Card')
    expect(painted('card')).toMatchObject({
      flexDirection: 'row',
      elevation: 4,
      opacity: 0.5,
      zIndex: 2,
    })
    expect(painted('title')).toMatchObject({ letterSpacing: 1 })
  })
})
