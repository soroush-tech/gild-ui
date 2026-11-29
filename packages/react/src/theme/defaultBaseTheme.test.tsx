// @vitest-environment node
import { getEngine } from '@umber-style/react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { createTheme, defineThemes } from '@gild-ui/core/theme'
import { styled } from '../style/styled'
import { baseTheme } from './themes'
import { useTheme } from '../styleEngine'

const Probe = () => {
  const theme = useTheme()
  return (
    <i data-h3={theme.typography.h3.element} data-defaults={theme.defaults?.size}>
      {theme.typography.h3.element}
    </i>
  )
}
const Card = styled('div', { name: 'Card' })({ padding: 4 })
const render = () =>
  renderToString(
    <Card>
      <Probe />
    </Card>
  )

describe('the base theme of the engine', () => {
  it('is the built-in theme when an app defines no themes, so nothing without a provider is empty', () => {
    expect(render()).toContain('data-h3="h3"')
    expect(getEngine().givenTheme).toBe(baseTheme)
  })

  it('is the default theme of defineThemes: its components and its defaults', () => {
    const own = createTheme(baseTheme, { defaults: { size: 'lg' } })
    const themes = defineThemes(
      { light: own, dark: own },
      { Card: { defaultProps: { size: 'xl' } } }
    )
    expect(getEngine().givenTheme).toBe(themes.light)
    const html = render()
    expect(html).toContain('data-defaults="lg"')
    expect(html).toMatch(/<div class="soroush-[a-z0-9-]+"/)
  })

  it('is the theme options.default names', () => {
    const own = createTheme(baseTheme, { defaults: { size: 'sm' } })
    const themes = defineThemes({ light: baseTheme, dark: own }, {}, { default: 'dark' })
    expect(getEngine().givenTheme).toBe(themes.dark)
    expect(render()).toContain('data-defaults="sm"')
  })
})
