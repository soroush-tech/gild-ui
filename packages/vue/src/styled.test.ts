import { h, type Component } from 'vue'
import { baseTheme, defineThemes } from '@gild-ui/core/theme'
import { mountThemed, must, rulesOf } from './testing/css'
import { styled } from './styled'

const Plain = styled('div')({ color: 'red' })
const Named = styled('div', { name: 'Thing' })({ color: 'red' })
const Label = styled('span', { name: 'Thing', slot: 'label' })({ color: 'red' })

const themed = (components: object) => defineThemes({ light: baseTheme }, components).light

/** The rules of the element a styled component renders, under a theme. */
const rules = (component: Component, props: Record<string, unknown> = {}, theme = baseTheme) =>
  rulesOf(must(mountThemed(() => h(component, props), theme).find('div, span').element))

describe('styled', () => {
  it('is the styled of the engine for a root with no name', () => {
    const theme = themed({ Thing: { styleOverrides: { root: { margin: 0 } } } })
    expect(rules(Plain, {}, theme)).toContain('color:red')
    expect(rules(Plain, {}, theme)).not.toContain('margin')
  })

  it('adds nothing for a theme with no components, or none of the name', () => {
    expect(rules(Named)).toContain('color:red')
    expect(
      rules(Named, {}, themed({ Other: { styleOverrides: { root: { margin: 0 } } } }))
    ).not.toContain('margin')
  })

  it('adds the styleOverrides of its slot after its own styles', () => {
    const theme = themed({
      Thing: { styleOverrides: { root: { color: 'blue' }, label: { margin: 0 } } },
    })
    expect(rules(Named, {}, theme)).toContain('color:blue')
    expect(rules(Named, {}, theme)).not.toContain('color:red')
    expect(rules(Label, {}, theme)).toContain('margin:0')
    expect(rules(Label, {}, theme)).toContain('color:red')
  })

  it('has nothing for a slot the theme does not style, or a config without styleOverrides', () => {
    const rootOnly = themed({ Thing: { styleOverrides: { root: { margin: 0 } } } })
    expect(rules(Label, {}, rootOnly)).toBe(rules(Label))
    expect(rules(Named, {}, themed({ Thing: { variants: [] } }))).toBe(rules(Named))
  })

  it('calls a style with the theme and the owner state', () => {
    const theme = themed({
      Thing: {
        styleOverrides: {
          root: ({ ownerState }: { ownerState: { tone?: string } }) => ({
            content: `"${ownerState.tone}"`,
          }),
        },
      },
    })
    expect(rules(Named, { tone: 'warm' }, theme)).toContain('content:"warm"')
  })

  it('adds the variants of the root whose props match, and only those of the root', () => {
    const theme = themed({
      Thing: {
        variants: [
          { props: { tone: 'warm' }, style: { opacity: 0.1 } },
          { props: { tone: 'cold' }, style: { opacity: 0.2 } },
          {
            props: { tone: 'warm' },
            style: ({ ownerState }: { ownerState: object }) => ({
              zIndex: Object.keys(ownerState).length,
            }),
          },
        ],
      },
    })
    expect(rules(Named, { tone: 'warm' }, theme)).toContain('opacity:0.1')
    expect(rules(Named, { tone: 'warm' }, theme)).not.toContain('opacity:0.2')
    expect(rules(Named, { tone: 'warm' }, theme)).toContain('z-index:')
    expect(rules(Label, { tone: 'warm' }, theme)).not.toContain('opacity')
  })

  it('lets the system props win over the theme', () => {
    const WithSystem = styled('div', {
      name: 'Thing',
      systemProps: [
        ({ m }: Record<string, unknown>) => ({ margin: typeof m === 'number' ? m : null }),
      ],
    })()
    const theme = themed({ Thing: { styleOverrides: { root: { margin: 9 } } } })
    expect(rules(WithSystem, { m: 3 }, theme)).toContain('margin:3px')
    expect(rules(WithSystem, {}, theme)).toContain('margin:9px')
  })
})
