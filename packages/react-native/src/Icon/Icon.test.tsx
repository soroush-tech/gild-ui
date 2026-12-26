import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { drawn, forgetDrawings } from '../testing/svg'
import { hostProps, painted } from '#root/vitest.react-native'
import { Icon, icons, type IconName } from '.'
import { IconToneContext } from './IconTone'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

describe('Icon', () => {
  afterEach(forgetDrawings)

  it('is a view of the size of the theme, hidden from the screen reader', () => {
    renderThemed(<Icon name="add" data-testid="icon" />)
    expect(hostProps('icon')['aria-hidden']).toBe(true)
    expect(painted('icon')).toMatchObject({ width: 24, height: 24 })
  })

  it('takes a size of the theme, a length or a number', () => {
    renderThemed(
      <>
        <Icon name="add" data-testid="sm" size="sm" />
        <Icon name="add" data-testid="rem" size="2rem" />
        <Icon name="add" data-testid="number" size={20} />
      </>
    )
    expect(painted('sm')).toMatchObject({ width: 16, height: 16 })
    expect(painted('rem').width).toBe(32)
    expect(painted('number').height).toBe(20)
  })

  it("draws `inherit` in a real color: the one a component around it gives, else the text's", () => {
    renderThemed(
      <>
        <Icon name="add" color="inherit" />
        <IconToneContext.Provider value="#123456">
          <Icon name="add" color="inherit" />
          <Icon name="add" color="secondary" />
        </IconToneContext.Provider>
      </>
    )
    expect(drawn('Svg').map((svg) => svg.color)).toEqual([
      darkTheme.text.initial,
      '#123456',
      darkTheme.text.secondary,
    ])
  })

  it('draws the icon of its name, filled with the color of the text', () => {
    renderThemed(<Icon name="add" color="secondary" />)
    const [svg] = drawn('Svg')
    expect(svg).toMatchObject({
      viewBox: '0 0 24 24',
      width: '100%',
      height: '100%',
      color: darkTheme.text.secondary,
      fill: darkTheme.text.secondary,
    })
    expect(svg).not.toHaveProperty('xmlns')
    expect(drawn('Path')).toEqual([{ d: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z' }])
  })

  it('paints over the fill an asset bakes in, and fills nothing a stroked icon leaves open', () => {
    renderThemed(
      <>
        <Icon name="lock" />
        <Icon name="external_link" />
      </>
    )
    const [lock, link] = drawn('Svg')
    expect(lock).toMatchObject({ fill: darkTheme.text.primary, width: '100%' })
    expect(link).toMatchObject({
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
      color: darkTheme.text.primary,
    })
    expect(drawn('Polyline')).toEqual([{ fill: 'none', points: '15 3 21 3 21 9' }])
    expect(drawn('Line')).toEqual([{ x1: 10, y1: 14, x2: 21, y2: 3 }])
  })

  it("takes the theme's accent text color when it has no color", () => {
    const themes = defineThemes({ light: { ...darkTheme, defaults: { accentTextColor: 'error' } } })
    renderThemed(<Icon name="hub" />, themes.light)
    expect(drawn('Svg')[0].color).toBe(darkTheme.text.error)
  })

  it('keeps its own props from the view, and takes the style props and a style', () => {
    renderThemed(<Icon name="hub" data-testid="icon" m={1} style={sheet.own} />)
    expect(painted('icon')).toMatchObject({ margin: 8, opacity: 0.5 })
    for (const name of ['name', 'color', 'size', 'm']) {
      expect(hostProps('icon')).not.toHaveProperty(name)
    }
  })

  it.each(Object.keys(icons) as IconName[])('draws %s', (name) => {
    renderThemed(<Icon name={name} />)
    const shapes = ['Path', 'Circle', 'Rect', 'Line', 'Polyline'].flatMap(drawn)
    expect(shapes.length).toBeGreaterThan(0)
  })
})
