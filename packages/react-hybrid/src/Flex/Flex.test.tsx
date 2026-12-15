import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { Flex } from '.'

describe('Flex', () => {
  it('is one flex container, a column by default', () => {
    renderThemed(<Flex data-testid="flex" />)
    expect(platform.hostName('flex')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.painted('flex')).toMatchObject({ display: 'flex', flexDirection: 'column' })
  })

  it('reads the flexbox props and the style props of View', () => {
    renderThemed(
      <Flex
        data-testid="flex"
        flexDirection="row"
        alignItems="center"
        gap={2}
        width="200px"
        p={1}
      />
    )
    expect(platform.painted('flex')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      width: 200,
      padding: 8,
    })
  })

  it('takes the looks of `theme.components.Flex` and of `theme.components.View`', () => {
    const theme = {
      ...darkTheme,
      components: {
        View: { styleOverrides: { root: { opacity: 0.5 } } },
        Flex: { styleOverrides: { root: { flexDirection: 'row-reverse' as const } } },
      },
    }
    renderThemed(<Flex data-testid="flex" />, theme)
    expect(platform.painted('flex')).toMatchObject({ opacity: 0.5, flexDirection: 'row-reverse' })
  })

  it('renders the tag `as` names, as one element', () => {
    renderThemed(
      <Flex data-testid="flex" as="nav">
        <Flex data-testid="item" />
      </Flex>
    )
    expect(platform.hostName('flex')).toBe(platform.select({ web: 'nav', native: 'View' }))
    expect(platform.painted('flex')).toMatchObject({ display: 'flex' })
  })
})
