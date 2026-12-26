import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Button } from '../Button'
import { hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Badge } from '.'

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const mark = { badge: { 'data-testid': 'mark' } }
const anchor = () => hostsOf('View').find((props) => props['aria-hidden'] === true)
// The count: the one text of a badge without a label over no text.
const count = () => hostsOf('Text').at(-1)

describe('Badge', () => {
  it('draws its count over its child, on the end corner, hidden from assistive technology', () => {
    renderThemed(
      <Badge data-testid="root" badgeContent={4} slotProps={mark}>
        <Button>Mail</Button>
      </Badge>
    )
    expect(painted('root')).toMatchObject({
      position: 'relative',
      flexDirection: 'row',
      alignSelf: 'flex-start',
    })
    expect(document.querySelector('[data-host="Pressable"]')).not.toBeNull()
    expect(painted(anchor()!)).toMatchObject({
      position: 'absolute',
      top: 0,
      end: 0,
      width: 0,
      height: 0,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    })
    expect(painted('mark')).toMatchObject({
      position: 'absolute',
      backgroundColor: darkTheme.palette.error.main,
      borderRadius: 9999,
      minWidth: 20,
      minHeight: 20,
      paddingHorizontal: points(darkTheme.space[1]),
    })
    expect(painted(count()!)).toMatchObject({
      color: darkTheme.palette.error.contrastText,
      fontSize: points(darkTheme.fontSizes[0]),
    })
    expect(count()?.children).toBe(4)
  })

  // jsdom lays nothing out, so what is checked is the cause of the cropped count a phone drew: the layout
  // engine keeps a child of a point of no size no wider than it, in its flow or absolute in a column,
  // so the badge was its least width and cut "99+" off. Absolute in the anchor's row, it is as wide as
  // its count; it has no fixed height and clips nothing, and its text has no font padding to push it
  // off the middle.
  it('is as wide as its count, three characters or more, and clips none of it', () => {
    renderThemed(<Badge badgeContent={120} slotProps={mark} />)
    expect(count()?.children).toBe('99+')
    expect(painted('mark')).not.toHaveProperty('width')
    expect(painted('mark')).not.toHaveProperty('height')
    expect(painted('mark')).not.toHaveProperty('overflow')
    expect(painted(count()!)).toMatchObject({ includeFontPadding: false })
    expect(painted(count()!)).not.toHaveProperty('lineHeight')
  })

  it('shows a count past max as max+, and nothing for zero unless asked', () => {
    renderThemed(<Badge badgeContent={120} />)
    expect(count()?.children).toBe('99+')
    renderThemed(<Badge badgeContent={0} />)
    renderThemed(<Badge badgeContent={3} isHidden />)
    expect(hostsOf('Text')).toHaveLength(1)
    renderThemed(<Badge badgeContent={0} shouldShowZero />)
    expect(hostsOf('Text').at(-1)?.children).toBe(0)
  })

  it('draws a dot without its count, on the start corner of a circle, from the bottom', () => {
    renderThemed(
      <Badge
        variant="dot"
        badgeContent={5}
        color="primary"
        overlap="circular"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'start' }}
        slotProps={mark}
      />
    )
    expect(painted(anchor()!)).toMatchObject({ bottom: '14%', start: '14%' })
    expect(painted(anchor()!)).not.toHaveProperty('end')
    expect(painted('mark')).toMatchObject({
      width: 8,
      height: 8,
      backgroundColor: darkTheme.palette.primary.main,
    })
    expect(count()).toBeUndefined()
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      { Badge: { defaultProps: { max: 9, color: 'secondary' } } }
    )
    renderThemed(<Badge badgeContent={20} slotProps={mark} />, themes.dark)
    expect(count()?.children).toBe('9+')
    expect(painted('mark').backgroundColor).toBe(darkTheme.palette.secondary.main)
  })

  it('has a label a screen reader hears, and none without a badge', () => {
    renderThemed(
      <Badge badgeContent={4} badgeLabel="4 new" slotProps={{ label: { 'data-testid': 'label' } }}>
        <Button>Mail</Button>
      </Badge>
    )
    expect(document.querySelector('[data-testid="label"]')?.textContent).toBe('4 new')
    expect(painted('label')).toMatchObject({ position: 'absolute', width: 1, overflow: 'hidden' })
    renderThemed(<Badge badgeLabel="none" />)
    expect(document.body.textContent).not.toContain('none')
  })

  it('takes `style`, the space props and theme.components.Badge', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Badge: { styleOverrides: { root: { zIndex: 3 }, badge: { zIndex: 4 } } } }
    )
    renderThemed(
      <Badge data-testid="root" badgeContent={1} style={sheet.own} m={1} slotProps={mark} />,
      themes.dark
    )
    expect(painted('root')).toMatchObject({ opacity: 0.5, margin: 8, zIndex: 3 })
    expect(painted('mark')).toMatchObject({ zIndex: 4 })
    expect(hostProps('root')).not.toHaveProperty('m')
  })
})
