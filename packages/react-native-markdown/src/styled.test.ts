import { themeStyles } from './styled'

const props = (components: unknown, extra: object = {}) => ({ theme: { components }, ...extra })

describe('themeStyles', () => {
  it('gives nothing for a theme without the component', () => {
    expect(themeStyles('Quote')(props(undefined))).toEqual({})
    expect(themeStyles('Quote')(props({ Other: {} }))).toEqual({})
    expect(themeStyles('Quote')(props({ Quote: {} }))).toEqual({})
  })

  it('gives the style override of the slot, as an object or as a function of the theme and the props', () => {
    const components = {
      Quote: {
        styleOverrides: {
          root: { opacity: 0.5 },
          other: ({ theme, ownerState }: { theme: object; ownerState: { tone: string } }) => ({
            tone: ownerState.tone,
            hasTheme: 'components' in theme,
          }),
        },
      },
    }
    expect(themeStyles('Quote')(props(components))).toEqual({ opacity: 0.5 })
    expect(themeStyles('Quote', 'other')(props(components, { tone: 'x' }))).toEqual({
      tone: 'x',
      hasTheme: true,
    })
    expect(themeStyles('Quote', 'missing')(props(components))).toEqual({})
  })

  it('adds the variants of the root that match its props, in order', () => {
    const components = {
      Quote: {
        variants: [
          { props: { tone: 'a' }, style: { opacity: 0.1 } },
          { props: { tone: 'b' }, style: { opacity: 0.2 } },
          { props: { tone: 'a' }, style: () => ({ zIndex: 3 }) },
        ],
      },
    }
    expect(themeStyles('Quote')(props(components, { tone: 'a' }))).toEqual({
      opacity: 0.1,
      zIndex: 3,
    })
    expect(themeStyles('Quote', 'surface')(props(components, { tone: 'a' }))).toEqual({})
  })
})
