import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { useTheme } from '.'

const Name = defineComponent(() => {
  const theme = useTheme()
  return () => h('output', theme.value.name)
})

describe('useTheme', () => {
  it('gives the theme of the provider as a computed ref', () => {
    const wrapper = mount({
      render: () =>
        h(ThemeProvider, { theme: createTheme(baseTheme, { name: 'mine' }) }, () => h(Name)),
    })
    expect(wrapper.text()).toBe('mine')
  })

  it('gives the theme the engine was configured with when there is no provider', () => {
    expect(mount(Name).text()).toBe(baseTheme.name)
  })
})
