import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, finger, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { Typography } from '../Typography'
import { Breadcrumbs } from '.'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const points = (length: string | number) => Number.parseFloat(String(length))
const nine = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth']
const testIds = {
  root: { 'data-testid': 'root' },
  list: { 'data-testid': 'list' },
  collapsed: { 'data-testid': 'collapsed' },
}

const trail = (names: string[], props: Partial<React.ComponentProps<typeof Breadcrumbs>> = {}) =>
  renderThemed(
    <Breadcrumbs aria-label="Breadcrumb" expandLabel="Show path" slotProps={testIds} {...props}>
      {names.map((name) => (
        <Typography key={name}>{name}</Typography>
      ))}
    </Breadcrumbs>
  )

const text = () => document.querySelector('[data-testid="list"]')?.textContent
const separators = () => hostsOf('View').filter((props) => props['aria-hidden'] === true)

describe('Breadcrumbs', () => {
  it('is a navigation landmark of crumbs in a row, a hidden separator between two', () => {
    trail(['first', 'second'])
    expect(hostProps('root')).toMatchObject({ role: 'navigation', 'aria-label': 'Breadcrumb' })
    expect(document.querySelector('[data-testid="root"]')?.getAttribute('data-host')).toBe('View')
    expect(painted('list')).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap' })
    expect(text()).toBe('first/second')
    const [separator] = separators()
    expect(painted(separator)).toMatchObject({
      marginStart: points(darkTheme.space[1]),
      marginEnd: points(darkTheme.space[1]),
    })
    const slash = hostsOf('Text').find((props) => props.children === '/')
    expect(painted(slash!)).toMatchObject({ color: darkTheme.text.secondary })
  })

  it('collapses past maxItems to its first and last crumbs and a button between them', () => {
    trail(nine)
    expect(text()).toBe('first//ninth')
    expect(hostProps('collapsed')).toMatchObject({ role: 'button', 'aria-label': 'Show path' })
    expect(painted('collapsed')).toMatchObject({
      borderRadius: points(darkTheme.radii.sm),
      backgroundColor: darkTheme.background.paper,
    })
    act(() => finger.down('collapsed'))
    expect(painted('collapsed').backgroundColor).not.toBe(darkTheme.background.paper)
    act(() => finger.up('collapsed'))
  })

  it('shows the whole trail when the button is pressed', () => {
    trail(nine)
    act(() => call('collapsed', 'onPress'))
    expect(text()).toBe(nine.join('/'))
    expect(document.querySelector('[data-host="Pressable"]')).toBeNull()
  })

  it('keeps as many crumbs before and after the button as it is told, or shows them all', () => {
    trail(nine, { maxItems: 4, itemsBeforeCollapse: 2, itemsAfterCollapse: 2 })
    expect(text()).toBe('first/second//eighth/ninth')
  })

  it('shows every crumb when the crumbs before and after the button would cover them all', () => {
    trail(['first', 'second', 'third', 'fourth'], {
      maxItems: 3,
      itemsBeforeCollapse: 2,
      itemsAfterCollapse: 2,
    })
    expect(text()).toBe('first/second/third/fourth')
  })

  it('takes a separator of its own: text in the trail color, a node as it is', () => {
    trail(['first', 'second'], { separator: 1 })
    expect(text()).toBe('first1second')
    trail(['first', 'second'], { separator: <Typography data-testid="chevron">{'>'}</Typography> })
    expect(hostProps('chevron').children).toBe('>')
  })

  it('puts an icon of its own in the button, else the icon of the trail color', () => {
    trail(['first', 'second', 'third'], { maxItems: 2, color: 'error' })
    const icon = hostsOf('View').find(
      (props) => props['aria-hidden'] === true && painted(props).width
    )
    expect(painted(icon!)).toMatchObject({ width: 16, height: 16 })
    function FirstPage() {
      return <Typography data-testid="first-page">|</Typography>
    }
    trail(['first', 'second', 'third'], { maxItems: 2, slots: { collapsedIcon: FirstPage } })
    expect(hostProps('first-page')).toBeDefined()
  })

  it('is a Typography: its color and typography reach the root and the separator', () => {
    trail(['first', 'second'], { color: 'error', typography: 'caption' })
    expect(painted('root')).toMatchObject({ color: darkTheme.text.error })
    const slash = hostsOf('Text').find((props) => props.children === '/')
    expect(painted(slash!)).toMatchObject({
      color: darkTheme.text.error,
      fontSize: points(darkTheme.fontSizes[0]),
    })
  })

  it("skips children that aren't elements", () => {
    renderThemed(
      <Breadcrumbs slotProps={testIds}>
        <Typography>first</Typography>
        {null}
        text
        <Typography>second</Typography>
      </Breadcrumbs>
    )
    expect(text()).toBe('first/second')
  })

  it("takes the theme's defaults - its separator, collapse, label and color", () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Breadcrumbs: {
          defaultProps: {
            separator: '>',
            maxItems: 2,
            expandLabel: 'Afficher le chemin',
            color: 'primary',
          },
        },
      }
    )
    renderThemed(
      <Breadcrumbs slotProps={testIds}>
        <Typography>first</Typography>
        <Typography>second</Typography>
        <Typography>third</Typography>
      </Breadcrumbs>,
      themes.dark
    )
    expect(hostProps('collapsed')['aria-label']).toBe('Afficher le chemin')
    expect(text()).toBe('first>>third')
    expect(painted('root')).toMatchObject({ color: darkTheme.text.primary })
  })

  it('puts the style and attributes of each slot on its element, and the theme its overrides', () => {
    const sheet = StyleSheet.create({ mark: { opacity: 0.5 }, own: { zIndex: 2 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Breadcrumbs: { styleOverrides: { list: { zIndex: 3 } } } }
    )
    const mark = (name: string) => ({
      style: sheet.mark,
      'data-testid': name,
      'aria-details': name,
    })
    renderThemed(
      <Breadcrumbs
        maxItems={2}
        style={sheet.own}
        slotProps={{
          root: mark('root'),
          list: mark('list'),
          item: mark('item'),
          separator: mark('separator'),
          collapsed: mark('collapsed'),
          collapsedIcon: mark('icon'),
        }}
      >
        <Typography>first</Typography>
        <Typography>second</Typography>
        <Typography>third</Typography>
      </Breadcrumbs>,
      themes.dark
    )
    for (const name of ['root', 'list', 'item', 'separator', 'collapsed', 'icon']) {
      expect(hostProps(name)['aria-details']).toBe(name)
      expect(painted(name)).toMatchObject({ opacity: 0.5 })
    }
    expect(painted('root')).toMatchObject({ zIndex: 2 })
    expect(painted('list')).toMatchObject({ zIndex: 3 })
  })
})
