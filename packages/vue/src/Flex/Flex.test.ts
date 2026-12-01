import { baseTheme, defineThemes } from '@gild-ui/core/theme'
import { mountComponent, rulesOf } from '../testing/css'
import { Flex } from './Flex'

describe('Flex', () => {
  it('is a column by default', () => {
    const wrapper = mountComponent(Flex, {}, { default: () => 'content' })
    const element = wrapper.find('div').element
    expect(element.textContent).toBe('content')
    expect(rulesOf(element)).toContain('display:flex')
    expect(rulesOf(element)).toContain('flex-direction:column')
  })

  it('takes the flexbox and space props', () => {
    const { element } = mountComponent(Flex, {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 2,
      p: 1,
    }).find('div')
    expect(rulesOf(element)).toContain('flex-direction:row')
    expect(rulesOf(element)).toContain('justify-content:center')
    expect(rulesOf(element)).toContain('gap:var(--soroush-space-2)')
    expect(rulesOf(element)).toContain('padding:var(--soroush-space-1)')
  })

  it('takes the props of a View', () => {
    const { element } = mountComponent(Flex, {
      bg: 'paper',
      slotProps: { root: { className: 'x' } },
    }).find('div')
    expect(rulesOf(element)).toContain('background-color:var(--soroush-background-paper)')
    expect(element.classList).toContain('x')
  })

  it('applies theme.components.Flex and theme.components.View', () => {
    const themes = defineThemes(
      { light: baseTheme },
      {
        Flex: { styleOverrides: { root: { color: 'red' } } },
        View: { styleOverrides: { root: { opacity: 0.5 } } },
      }
    )
    const { element } = mountComponent(Flex, {}, {}, themes.light).find('div')
    expect(rulesOf(element)).toContain('color:red')
    expect(rulesOf(element)).toContain('opacity:0.5')
  })
})
