import { darkTheme } from '@gild-ui/core/theme'
import { ColorScope } from '../base/ColorScope'
import { drawing } from '../../test/drawing'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Icon, icons, type IconName } from '.'

const { own } = StyleSheet.create({ own: { opacity: 0.5 } })

describe('Icon', () => {
  it('is an svg on the web and a view holding the drawing on a phone, hidden from the screen reader', () => {
    renderThemed(<Icon name="add" data-testid="icon" />)
    expect(platform.hostName('icon')).toBe(platform.select({ web: 'svg', native: 'View' }))
    expect(platform.hostProps('icon')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    expect(drawing('icon').map(({ name }) => name)).toEqual(['svg', 'path'])
    expect(drawing('icon')[1].props).toEqual({ d: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z' })
  })

  it('is the size of the theme by default, `lg`', () => {
    renderThemed(<Icon name="hub" data-testid="icon" />)
    expect(platform.painted('icon')).toMatchObject({ width: 24, height: 24 })
  })

  it('takes a size of the theme, a length or a number', () => {
    renderThemed(
      <>
        <Icon name="hub" data-testid="sm" size="sm" />
        <Icon name="hub" data-testid="md" size="md" />
        <Icon name="hub" data-testid="rem" size="2rem" />
        <Icon name="hub" data-testid="number" size={20} />
      </>
    )
    expect(platform.painted('sm')).toMatchObject({ width: 16, height: 16 })
    expect(platform.painted('md')).toMatchObject({ width: 20, height: 20 })
    expect(platform.painted('rem')).toMatchObject({ width: 32, height: 32 })
    expect(platform.painted('number')).toMatchObject({ width: 20, height: 20 })
  })

  it('is painted in the colour of `theme.text`: the CSS colour on the web, the drawing colour on a phone', () => {
    renderThemed(<Icon name="add" data-testid="icon" color="secondary" />)
    const [svg] = drawing('icon')
    expect(svg.props).toMatchObject({ viewBox: '0 0 24 24', fill: 'currentColor' })
    expect(
      String(
        platform.select({ web: platform.painted('icon').color, native: svg.props.color })
      ).toLowerCase()
    ).toBe(darkTheme.text.secondary.toLowerCase())
  })

  it('paints over the fill an asset bakes in, and fills nothing a stroked icon leaves open', () => {
    renderThemed(
      <>
        <Icon name="add_circle" data-testid="filled" />
        <Icon name="external_link" data-testid="stroked" />
      </>
    )
    expect(drawing('filled')[0].props.fill).toBe('currentColor')
    expect(drawing('stroked')[0].props).toMatchObject({
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
    })
    expect(drawing('stroked').slice(1)).toContainEqual({
      name: 'line',
      props: { x1: 10, y1: 14, x2: 21, y2: 3 },
    })
  })

  it('draws on the web with `fill: currentColor` in its CSS, which wins over an attribute', () => {
    renderThemed(<Icon name="hub" data-testid="icon" />)
    expect(platform.painted('icon').fill).toBe(
      platform.select({ web: 'currentcolor', native: undefined })
    )
  })

  it("takes the theme's accent text colour when it has no colour", () => {
    const theme = { ...darkTheme, defaults: { accentTextColor: 'error' as const } }
    renderThemed(<Icon name="hub" data-testid="accent" />, theme)
    expect(
      String(
        platform.select({
          web: platform.painted('accent').color,
          native: drawing('accent')[0].props.color,
        })
      ).toLowerCase()
    ).toBe(darkTheme.text.error.toLowerCase())
  })

  it('takes the colour around it for `inherit`: the CSS colour on the web, the scope or the text on a phone', () => {
    renderThemed(
      <>
        <Icon name="hub" data-testid="text" color="inherit" />
        <ColorScope color="#123456">
          <Icon name="hub" data-testid="scoped" color="inherit" />
        </ColorScope>
      </>
    )
    expect(platform.select({ web: undefined, native: drawing('text')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.text.initial })
    )
    expect(platform.select({ web: undefined, native: drawing('scoped')[0].props.color })).toBe(
      platform.select({ web: undefined, native: '#123456' })
    )
  })

  it('keeps its own props from the element, and takes the style props and a style', () => {
    renderThemed(<Icon name="hub" data-testid="icon" m={1} style={own} />)
    expect(platform.painted('icon')).toMatchObject({ margin: 8, opacity: 0.5 })
    for (const name of ['name', 'color', 'size', 'm', 'currentColor'])
      expect(platform.hostProps('icon')).not.toHaveProperty(name)
  })

  it('takes the looks of `theme.components.Icon`', () => {
    const theme = {
      ...darkTheme,
      components: { Icon: { styleOverrides: { root: { opacity: 0.3 } } } },
    }
    renderThemed(<Icon name="hub" data-testid="icon" />, theme)
    expect(platform.painted('icon')).toMatchObject({ opacity: 0.3 })
  })

  it('draws an icon of the registry with the props it is given', () => {
    renderThemed(icons.add({ 'aria-label': 'Add', role: 'img', 'data-testid': 'drawn' } as never))
    expect(platform.hostProps('drawn')).toMatchObject({ 'aria-label': 'Add', role: 'img' })
    expect(drawing('drawn').map(({ name }) => name)).toEqual(['svg', 'path'])
  })

  it.each(Object.keys(icons) as IconName[])('draws %s', (name) => {
    renderThemed(<Icon name={name} data-testid="icon" />)
    expect(drawing('icon').length).toBeGreaterThan(1)
  })
})
