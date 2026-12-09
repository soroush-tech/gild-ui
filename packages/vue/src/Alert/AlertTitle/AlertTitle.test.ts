import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { mountComponent, rulesOf } from '../../testing/css'
import { Alert } from '../Alert'
import { AlertTitle } from './AlertTitle'

describe('AlertTitle', () => {
  it('is the first line of the message, heavier', () => {
    const wrapper = mountComponent(
      Alert,
      {},
      {
        default: () => [
          h(AlertTitle, { class: 't', 'data-testid': 'title' }, () => 'Title'),
          'Text',
        ],
      }
    )
    const title = wrapper.find('[data-testid="title"]')
    expect(title.text()).toBe('Title')
    expect(title.classes()).toContain('t')
    const rules = rulesOf(title.element)
    expect(rules).toContain('margin-bottom:var(--gild-space-0-25)')
    expect(rules).toContain('font-weight:var(--gild-font-weights-semi-bold)')
  })

  it('takes a style and the theme styleOverrides', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const themes = defineThemes(
      { light: darkTheme },
      { AlertTitle: { styleOverrides: { root: { opacity: 0.5 } } } }
    )
    const title = mountComponent(AlertTitle, { style: sheet.own }, {}, themes.light).find('div')
    const rules = rulesOf(title.element)
    expect(rules).toContain('color:red')
    expect(rules).toContain('opacity:0.5')
  })
})
