import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'
import { useDefaultProps } from '.'
import type { ThemeComponents } from '.'

const defaultsUnder = (theme: typeof darkTheme) => {
  let seen: object | undefined
  const Reader = defineComponent(() => {
    const defaults = useDefaultProps('Button')
    return () => {
      seen = defaults.value
      return null
    }
  })
  mount({ render: () => h(ThemeProvider, { theme }, () => h(Reader)) })
  return seen
}

describe('useDefaultProps', () => {
  it('gives the defaultProps of the component in the theme', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Button: { defaultProps: { size: 'lg' } },
    } satisfies ThemeComponents)
    expect(defaultsUnder(themes.light)).toEqual({ size: 'lg' })
  })

  it('gives an empty object for a component the theme does not name, or one with none', () => {
    expect(defaultsUnder(darkTheme)).toEqual({})
    expect(defaultsUnder(defineThemes({ light: darkTheme }, { Flex: {} }).light)).toEqual({})
    expect(defaultsUnder(defineThemes({ light: darkTheme }, { Button: {} }).light)).toEqual({})
  })
})
