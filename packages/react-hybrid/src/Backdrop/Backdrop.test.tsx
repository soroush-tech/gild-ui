import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Backdrop } from '.'

describe('Backdrop', () => {
  it("covers what holds it, in the theme's backdrop colour", () => {
    renderThemed(<Backdrop data-testid="backdrop" />)
    expect(platform.painted('backdrop')).toMatchObject({
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: platform.select({ web: 'rgba(0, 0, 0, 0.7)', native: '#000000b3' }),
    })
  })

  it('covers the window behind the content and lets a press through on the web, and covers its view on a phone', () => {
    renderThemed(<Backdrop data-testid="backdrop" />)
    expect(platform.painted('backdrop')).toMatchObject(
      platform.select({
        web: { position: 'fixed', zIndex: -1, pointerEvents: 'none' },
        native: { position: 'absolute' },
      })
    )
  })

  it('takes another background', () => {
    renderThemed(<Backdrop data-testid="backdrop" bg="paper" />)
    expect(platform.painted('backdrop').backgroundColor).toBe(
      darkTheme.background.paper.toLowerCase()
    )
  })

  it('is hidden from the screen reader, and pressed with `onClick`', () => {
    const onClick = vi.fn()
    renderThemed(<Backdrop data-testid="backdrop" onClick={onClick} />)
    expect(platform.hostProps('backdrop')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    platform.press('backdrop')
    expect(onClick).toHaveBeenCalledOnce()
    expect(platform.hostName('backdrop')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
  })

  it('takes `style`, the aria attributes and the looks of theme.components.Backdrop', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Backdrop: { styleOverrides: { root: { padding: 4 } } } }
    )
    renderThemed(
      <Backdrop data-testid="backdrop" style={dim} aria-label="Close" aria-hidden={false} />,
      themes.dark
    )
    expect(platform.painted('backdrop')).toMatchObject({ padding: 4, opacity: 0.5 })
    expect(platform.hostProps('backdrop')['aria-label']).toBe('Close')
    expect(platform.hostProps('backdrop')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'false', native: false })
    )
  })
})
