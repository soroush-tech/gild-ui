import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { StyleSheet } from '../..'
import { MenuDivider } from '..'

describe('MenuDivider', () => {
  it('is a `role="separator"` hairline of the theme\'s light border', () => {
    renderThemed(<MenuDivider data-testid="divider" />)
    expect(platform.hostProps('divider').role).toBe('separator')
    expect(platform.painted('divider')).toMatchObject({
      height: 0,
      borderTopWidth: Number.parseFloat(String(darkTheme.borderWidths.thin)),
    })
  })

  it("takes `style` and the theme's looks", () => {
    const { roomy } = StyleSheet.create({ roomy: { marginTop: 9 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { MenuDivider: { styleOverrides: { root: { marginBottom: 7 } } } }
    )
    renderThemed(<MenuDivider data-testid="divider" style={roomy} />, themes.dark)
    expect(platform.painted('divider')).toMatchObject({ marginTop: 9, marginBottom: 7 })
  })
})
