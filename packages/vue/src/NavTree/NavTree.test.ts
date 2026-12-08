import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createSSRApp } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { mountThemed, rulesOf } from '../testing/css'
import { NavGroup, NavLink, NavTree } from '.'

describe('NavTree', () => {
  it('holds groups and links, in a column, with no role of its own', () => {
    const wrapper = mountThemed(() =>
      h(
        NavTree,
        { 'data-testid': 'tree' },
        {
          default: () => [
            h(
              NavGroup,
              {},
              { label: () => 'Components', default: () => h(NavLink, { href: '/a/' }, () => 'A') }
            ),
            h(NavLink, { href: '/b/' }, () => 'B'),
          ],
        }
      )
    )
    const tree = wrapper.find('[data-testid="tree"]')
    expect(rulesOf(tree.element)).toContain('flex-direction:column')
    expect(rulesOf(tree.element)).toContain('gap:var(--gild-space-1)')
    expect(tree.attributes('role')).toBeUndefined()
    expect(tree.attributes('color')).toBeUndefined()
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(['/a/', '/b/'])
  })

  it('gives its links its color', () => {
    const fill = (color?: 'secondary') =>
      rulesOf(
        mountThemed(() =>
          h(NavTree, { color }, () => h(NavLink, { href: '/', isCurrent: true }, () => 'A'))
        ).find('a').element
      )
    expect(fill('secondary')).toContain('palette-secondary-main')
    expect(fill()).toContain('palette-primary-main')
  })

  it('is in the server-rendered markup, links and all', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(ThemeProvider, { theme: darkTheme }, () =>
            h(NavTree, null, () =>
              h(
                NavGroup,
                { isCollapsible: true, isOpen: true },
                {
                  label: () => 'Components',
                  default: () => h(NavLink, { href: '/a/', isCurrent: true }, () => 'A'),
                }
              )
            )
          ),
      })
    )
    expect(html).toContain('<details')
    expect(html).toContain('href="/a/"')
    expect(html).toContain('aria-current="page"')
  })
})
