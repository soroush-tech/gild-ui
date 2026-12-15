import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { NavGroup, NavLink, NavTree } from '.'

const { padded } = StyleSheet.create({ padded: { paddingTop: 12 } })

describe('NavTree', () => {
  it('is a column of its groups and links, a step of the theme apart', () => {
    renderThemed(
      <NavTree data-testid="tree">
        <NavGroup label="Start">
          <NavLink href="/install/">Install</NavLink>
        </NavGroup>
        <NavLink href="/about/">About</NavLink>
      </NavTree>
    )
    expect(platform.painted('tree')).toMatchObject({
      flexDirection: 'column',
      gap: Number.parseFloat(String(darkTheme.space[1])),
    })
    expect(platform.textOf('tree')).toBe('StartInstallAbout')
  })

  it('takes the Flex props, `style` and the looks of `theme.components.NavTree`', () => {
    const theme = {
      ...darkTheme,
      components: { NavTree: { styleOverrides: { root: { opacity: 0.5 } } } },
    }
    renderThemed(<NavTree data-testid="tree" width="200px" style={padded} />, theme)
    expect(platform.painted('tree')).toMatchObject({ width: 200, paddingTop: 12, opacity: 0.5 })
  })
})
