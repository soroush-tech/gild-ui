import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { View } from '.'

const { half } = StyleSheet.create({ half: { opacity: 0.5 } })

describe('View', () => {
  it('is a div on the web and the platform view on a phone', () => {
    renderThemed(<View data-testid="view" />)
    expect(platform.hostName('view')).toBe(platform.select({ web: 'div', native: 'View' }))
  })

  it('reads its style props against the theme', () => {
    renderThemed(<View data-testid="view" m={1} p={2} width="100px" borderRadius="md" />)
    expect(platform.painted('view')).toMatchObject({
      margin: 8,
      padding: 16,
      width: 100,
      borderRadius: 8,
    })
  })

  it('reads a colour and a border width of the theme as the real value', () => {
    renderThemed(
      <View data-testid="view" bg="paper" borderStyle="solid" borderWidth="thin" opacity={0.25} />
    )
    expect(platform.painted('view')).toMatchObject({
      backgroundColor: darkTheme.background.paper.toLowerCase(),
      borderWidth: 1,
      opacity: 0.25,
    })
  })

  it('passes `aria-*` and `role` on, and names itself to the platform by `data-testid`', () => {
    renderThemed(<View data-testid="view" aria-label="Card" role="group" />)
    expect(platform.hostProps('view')).toMatchObject({ 'aria-label': 'Card', role: 'group' })
  })

  it('keeps `className` and `data-*` on the web, and drops them on a phone', () => {
    renderThemed(<View data-testid="view" className="card" data-row="2" />)
    const props = platform.hostProps('view')
    expect(props['data-row']).toBe(platform.select({ web: '2', native: undefined }))
    expect(String(props.class ?? props.className ?? '')).toMatch(
      platform.select({ web: /\bcard\b/, native: /^$/ })
    )
  })

  it('takes `style` after its own styles', () => {
    renderThemed(<View data-testid="view" opacity={1} style={half} />)
    expect(platform.painted('view')).toMatchObject({ opacity: 0.5 })
  })

  it('takes the looks `theme.components.View` gives it, below its style props', () => {
    const theme = {
      ...darkTheme,
      components: {
        View: {
          styleOverrides: { root: { opacity: 0.3, padding: 4 } },
          variants: [{ props: { role: 'note' }, style: { margin: 2 } }],
        },
      },
    }
    renderThemed(<View data-testid="view" role="note" p={1} />, theme)
    expect(platform.painted('view')).toMatchObject({ opacity: 0.3, padding: 8, margin: 2 })
  })

  it('renders the tag `as` names, which on a phone is what the tag means', () => {
    renderThemed(
      <>
        <View data-testid="section" as="section" />
        <View data-testid="heading" as="h2">
          Title
        </View>
      </>
    )
    expect(platform.hostName('section')).toBe(platform.select({ web: 'section', native: 'View' }))
    expect(platform.hostName('heading')).toBe(platform.select({ web: 'h2', native: 'Text' }))
    expect(platform.hostProps('heading').role).toBe(
      platform.select({ web: undefined, native: 'heading' })
    )
  })

  it('holds text, which a phone draws in a text of its own', () => {
    renderThemed(
      <View data-testid="view">
        Hello {'world'} {2}
      </View>
    )
    expect(platform.textOf('view')).toBe('Hello world 2')
  })

  it('is pressed with `onClick`', () => {
    const onClick = vi.fn()
    renderThemed(<View data-testid="view" onClick={onClick} />)
    platform.press('view')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.hostName('view')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
  })
})
