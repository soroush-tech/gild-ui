import { act, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { ThemeProvider } from '../../ThemeProvider'
import { call, hostProps, painted } from '../../../vitest.react-native'
import { Accordion, type AccordionProps } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionGroup } from '.'

const renderThemed = (ui: ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const item = (name: string, props: Partial<AccordionProps> = {}) => (
  <Accordion data-testid={name} {...props}>
    <AccordionSummary data-testid={`${name}-summary`}>{name}</AccordionSummary>
  </Accordion>
)
const press = (name: string) => act(() => call(`${name}-summary`, 'onPress', {}))
const expanded = (...names: string[]) =>
  names.map((name) => hostProps(`${name}-summary`)['aria-expanded'])

describe('AccordionGroup', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  it('keeps its accordions as they are, each its own, without isExclusive', () => {
    renderThemed(
      <AccordionGroup>
        {item('one')}
        {item('two')}
      </AccordionGroup>
    )
    press('one')
    press('two')
    expect(expanded('one', 'two')).toEqual([true, true])
  })

  it('closes the others as one is opened, one open at first staying until then', () => {
    renderThemed(
      <AccordionGroup isExclusive>
        {item('one', { defaultExpanded: true })}
        {item('two')}
        {item('three', { isExpanded: true })}
      </AccordionGroup>
    )
    expect(expanded('one', 'two', 'three')).toEqual([true, false, true])
    press('two')
    expect(expanded('one', 'two', 'three')).toEqual([false, true, true])
    press('two')
    expect(expanded('one', 'two')).toEqual([false, false])
  })

  it('keeps a gap between the accordions by default', () => {
    renderThemed(
      <AccordionGroup data-testid="group">
        {item('one')}
        {item('two')}
      </AccordionGroup>
    )
    expect(painted('group')).toMatchObject({ flexDirection: 'column', gap: 8 })
    expect(painted('two').borderTopWidth).toBeUndefined()
  })

  it('joins them attached: one border at each joint, the outer corners round', () => {
    renderThemed(
      <AccordionGroup data-testid="group" variant="attached">
        {item('one', { borderRadius: 'md' })}
        {item('two', { borderRadius: 'md' })}
        {item('three', { borderRadius: 'md' })}
      </AccordionGroup>
    )
    expect(painted('group').gap).toBe(0)
    expect(painted('one')).toMatchObject({
      borderRadius: 8,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    })
    expect(painted('one').borderTopWidth).toBeUndefined()
    expect(painted('two')).toMatchObject({
      borderTopWidth: 0,
      borderTopLeftRadius: 0,
      borderBottomRightRadius: 0,
    })
    expect(painted('three')).toMatchObject({ borderTopWidth: 0, borderTopRightRadius: 0 })
    expect(painted('three').borderBottomLeftRadius).toBeUndefined()
  })

  it('keeps a child that is no element in its place in an attached group', () => {
    const { container } = renderThemed(
      <AccordionGroup variant="attached">
        {item('one')}
        {7}
        {item('two')}
      </AccordionGroup>
    )
    expect(container.textContent).toBe('one7two')
    expect(painted('two').borderTopWidth).toBe(0)
  })

  it('takes isExclusive and variant from the theme, and a style and space props', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      {
        AccordionGroup: {
          defaultProps: { isExclusive: true, variant: 'attached' },
          styleOverrides: { root: { opacity: 0.25 } },
        },
      }
    )
    renderThemed(
      <AccordionGroup data-testid="group" m={1} style={sheet.own}>
        {item('one', { defaultExpanded: true })}
        {item('two')}
      </AccordionGroup>,
      themes.light
    )
    press('two')
    expect(expanded('one', 'two')).toEqual([false, true])
    expect(painted('group')).toMatchObject({ gap: 0, margin: 8, opacity: 0.5 })
  })
})
